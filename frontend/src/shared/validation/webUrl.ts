import { z } from 'zod'

export function optionalWebUrl(httpsOnly: boolean) {
  return z.string().trim().max(2048, 'Use at most 2,048 characters.').refine((value) => {
    if (!value) return true
    if (!/^https?:\/\/[^/]/i.test(value) || /[\s\\]/.test(value)) return false
    try {
      const url = new URL(value)
      return (url.protocol === 'https:' || (!httpsOnly && url.protocol === 'http:'))
        && !url.username && !url.password
    } catch {
      return false
    }
  }, httpsOnly ? 'Enter a valid HTTPS link.' : 'Enter a valid HTTP or HTTPS link.')
}
