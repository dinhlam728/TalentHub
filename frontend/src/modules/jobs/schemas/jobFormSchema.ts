import { z } from 'zod'

const SALARY_PATTERN = /^\d{1,15}$/

const optionalSalary = z.string().trim().refine(
  (value) => value === '' || SALARY_PATTERN.test(value),
  'Enter a whole number in VND (0 or greater, up to 15 digits).',
)

export const jobFormSchema = z.object({
  title: z.string().trim().min(1, 'Enter a job title.').max(200, 'Use at most 200 characters.'),
  description: z.string().max(16_383, 'Use at most 16,383 characters.'),
  requirements: z.string().max(16_383, 'Use at most 16,383 characters.'),
  requiredSkills: z.string().max(16_383, 'Use at most 16,383 characters.'),
  location: z.string().max(150, 'Use at most 150 characters.'),
  experienceLevel: z.enum(['', 'ENTRY_LEVEL', 'MID_LEVEL', 'SENIOR']),
  employmentType: z.enum(['', 'FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP']),
  salaryMin: optionalSalary,
  salaryMax: optionalSalary,
  deadlineAt: z.string().trim().refine((value) => {
    if (!value) return true
    const parsed = new Date(value)
    if (Number.isNaN(parsed.getTime())) return false
    const year = parsed.getUTCFullYear()
    return year >= 1000 && year <= 9999
  }, 'Enter a valid date and time.'),
}).superRefine((values, ctx) => {
  if (values.salaryMin !== '' && values.salaryMax !== '') {
    const min = BigInt(values.salaryMin)
    const max = BigInt(values.salaryMax)
    if (min > max) {
      ctx.addIssue({
        code: 'custom',
        path: ['salaryMax'],
        message: 'Maximum salary must be at least the minimum salary.',
      })
    }
  }
})

export type JobFormValues = z.infer<typeof jobFormSchema>
