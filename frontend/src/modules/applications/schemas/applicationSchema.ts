import { z } from 'zod'
import { optionalWebUrl } from '../../../shared/validation/webUrl'

export const applicationSchema = z.object({
  cvUrl: optionalWebUrl(true).min(1, 'Enter a CV link.'),
})
