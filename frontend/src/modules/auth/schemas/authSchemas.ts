import { z } from 'zod'

const email = z.string().trim().min(1, 'Enter your email.').max(254).pipe(z.email('Enter a valid email.'))
export const loginSchema = z.object({
  email,
  password: z.string().max(128).refine((value) => value.trim().length > 0, 'Enter your password.'),
})
export const registrationSchema = z.object({
  email,
  password: z.string()
    .min(15, 'Use at least 15 characters.')
    .max(128)
    .refine((value) => value.trim().length > 0, 'Password cannot be only spaces.'),
})
