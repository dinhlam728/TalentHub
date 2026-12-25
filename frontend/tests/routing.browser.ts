import { expect, test, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/**', (route) => route.abort())
})

async function withSession(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem('talenthub-session', JSON.stringify({ state: { accessToken: 'test' }, version: 0 }))
  })
}

const candidate = { id: 1, email: 'candidate@example.test', role: 'CANDIDATE' }

test('guests are redirected to sign in and can open registration', async ({ page }) => {
  await page.goto('/candidate/profile')
  await expect(page).toHaveURL('/login')
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()
  await page.getByRole('link', { name: 'Register', exact: true }).click()
  await expect(page).toHaveURL('/register')
  await expect(page.getByRole('heading', { name: 'Create a candidate account' })).toBeVisible()
})

test('candidates return home from recruiter routes and lose access on sign out', async ({ page }) => {
  await withSession(page)
  await page.route('**/api/v1/me', (route) => route.fulfill({ json: candidate }))
  await page.goto('/recruiter/jobs')
  await expect(page).toHaveURL('/candidate')
  await expect(page.getByRole('heading', { name: 'Candidate home' })).toBeVisible()
  await expect(page.getByRole('navigation').getByRole('link', { name: 'My profile' })).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL('/login')
  await expect(page.getByRole('navigation').getByRole('link', { name: 'My profile' })).toHaveCount(0)
})

test('recruiters return to their jobs from registration and candidate routes', async ({ page }) => {
  await withSession(page)
  await page.route('**/api/v1/me', (route) => route.fulfill({
    json: { id: 2, email: 'recruiter@example.test', role: 'RECRUITER' },
  }))
  await page.route('**/api/v1/recruiter/jobs?*', (route) => route.fulfill({
    json: { items: [], page: 0, size: 10, totalItems: 0, totalPages: 0 },
  }))
  for (const path of ['/register', '/candidate/applications']) {
    await page.goto(path)
    await expect(page).toHaveURL('/recruiter/jobs')
    await expect(page.getByRole('heading', { name: 'My job postings' })).toBeVisible()
  }
})

test('a failed session check can be retried without leaving the requested page', async ({ page }) => {
  await withSession(page)
  await page.route('**/api/v1/me', (route) => route.fulfill({ json: candidate }))
  await page.route('**/api/v1/me', (route) => route.fulfill({ status: 503 }), { times: 1 })
  await page.goto('/candidate')
  await expect(page.getByText('Could not check your session.')).toBeVisible()
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('heading', { name: 'Candidate home' })).toBeVisible()
  await expect(page).toHaveURL('/candidate')
})
