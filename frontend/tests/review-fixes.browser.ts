import { expect, test, type Page } from '@playwright/test'

const draft = {
  jobId: 7, title: 'Java Developer', status: 'DRAFT', updatedAt: '2026-12-01T00:00:00Z',
  salaryMin: null, salaryMax: null, deadlineAt: null,
}

async function asRecruiter(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem('talenthub-session', JSON.stringify({ state: { accessToken: 'test' }, version: 0 }))
  })
  await page.route('**/api/v1/me', (route) => route.fulfill({
    json: { id: 1, email: 'recruiter@example.test', role: 'RECRUITER' },
  }))
}

test.beforeEach(async ({ page }) => {
  // Never forward an unexpected browser test request to a local backend.
  await page.route('**/api/**', (route) => route.abort())
})

test('F01 shows the failed save after a concurrent publish removes the draft form', async ({ page }) => {
  await asRecruiter(page)
  let published = false
  await page.route('**/api/v1/recruiter/jobs/7', (route) => {
    if (route.request().method() === 'PATCH') {
      published = true
      return route.fulfill({ status: 409, json: { code: 'INVALID_JOB_STATE' } })
    }
    return route.fulfill({ json: published ? { ...draft, status: 'PUBLISHED' } : draft })
  })
  await page.goto('/recruiter/jobs/7')
  await page.locator('#job-title').fill('Edited title')
  await page.getByRole('button', { name: 'Save draft' }).click()
  await expect(page.getByRole('button', { name: 'Close job' })).toBeVisible()
  await expect(page.getByText(/your draft changes were not saved/i)).toBeVisible()
  await expect(page.getByText('Draft changes saved.')).toHaveCount(0)
})

test('F02 locks the draft until publish returns and clears errors on edit', async ({ page }) => {
  await asRecruiter(page)
  await page.route('**/api/v1/recruiter/jobs/7', (route) => route.fulfill({ json: draft }))
  const response = Promise.withResolvers<void>()
  await page.route('**/api/v1/recruiter/jobs/7/publish', async (route) => {
    await response.promise
    await route.fulfill({
      status: 409, json: { code: 'JOB_NOT_READY', fieldErrors: { requirements: 'Requirements are required.' } },
    })
  })
  await page.goto('/recruiter/jobs/7')
  const requirements = page.locator('#job-requirements')
  await page.getByRole('button', { name: 'Publish job' }).click()
  try {
    await expect(requirements).toBeDisabled()
    await expect(page.getByRole('button', { name: 'Save draft' })).toBeDisabled()
  } finally {
    response.resolve()
  }
  await expect(requirements).toHaveClass(/is-invalid/)
  await requirements.fill('Spring')
  await expect(requirements).not.toHaveClass(/is-invalid/)
  await expect(page.getByText(/Requirements are required/)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Publish job' })).toBeDisabled()
})

test('F03 offers a working reload when a route chunk is missing', async ({ page }) => {
  await page.route('**/assets/PublicJobDetailPage-*.js', (route) => route.fulfill({ status: 404 }), { times: 1 })
  await page.route('**/api/v1/jobs/7', (route) => route.fulfill({ json: { ...draft, status: 'PUBLISHED' } }))
  await page.goto('/jobs/7')
  await expect(page.getByRole('navigation')).toBeVisible()
  await page.getByRole('button', { name: 'Reload page' }).click()
  await expect(page.getByRole('heading', { name: draft.title })).toBeVisible()
})

test('F04 wraps a long job title on the recruiter application page at 360px', async ({ page }) => {
  await asRecruiter(page)
  await page.setViewportSize({ width: 360, height: 800 })
  const jobTitle = 'W'.repeat(100)
  await page.route('**/api/v1/recruiter/applications/1', (route) => route.fulfill({
    json: {
      id: 1, jobId: 7, jobTitle, status: 'APPLIED', appliedAt: draft.updatedAt,
      profileSnapshot: { fullName: 'Test Candidate', skills: [], cvUrl: 'https://example.test/cv' },
      history: [],
    },
  }))
  await page.goto('/recruiter/applications/1')
  await expect(page.getByRole('link', { name: jobTitle })).toBeVisible()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBe(0)
})
