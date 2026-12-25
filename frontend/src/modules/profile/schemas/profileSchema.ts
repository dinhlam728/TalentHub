import { z } from 'zod'
import { optionalWebUrl } from '../../../shared/validation/webUrl'

function textField(max: number) {
  return z.string().trim().max(max, `Use at most ${max.toLocaleString('en-US')} characters.`)
}

export const profileSchema = z.object({
  fullName: textField(120),
  contactEmail: textField(254).refine((value) => !value || z.email().safeParse(value).success, 'Enter a valid email address.'),
  professionalTitle: textField(120),
  phone: textField(32),
  summary: textField(16_383),
  experience: textField(16_383),
  education: textField(16_383),
  cvUrl: optionalWebUrl(true),
  portfolioUrl: optionalWebUrl(false),
  skillIds: z.array(z.number().int().positive()),
})

export type ProfileFormValues = z.infer<typeof profileSchema>
