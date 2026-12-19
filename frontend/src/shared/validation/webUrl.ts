import { z } from 'zod'
import { isValidWebUrl, MAX_WEB_URL_LENGTH } from './isValidWebUrl'

export function optionalWebUrl(httpsOnly: boolean) {
  return z.string().trim().max(MAX_WEB_URL_LENGTH, 'Use at most 2,048 characters.').refine(
    (value) => !value || isValidWebUrl(value, httpsOnly),
    httpsOnly ? 'Enter a valid HTTPS link.' : 'Enter a valid HTTP or HTTPS link.',
  )
}
