import { describe, expect, it } from 'vitest'
import { isValidWebUrl, MAX_WEB_URL_LENGTH } from './isValidWebUrl'
import { optionalWebUrl } from './webUrl'

describe('isValidWebUrl', () => {
  it('accepts valid HTTPS URLs and rejects HTTP when httpsOnly is true', () => {
    expect(isValidWebUrl('https://example.test/cv.pdf?version=2', true)).toBe(true)
    expect(isValidWebUrl('  https://example.test:8443/files/cv.pdf  ', true)).toBe(true)
    expect(isValidWebUrl('http://example.test/cv.pdf', true)).toBe(false)
  })

  it('accepts both HTTP and HTTPS URLs when httpsOnly is false', () => {
    expect(isValidWebUrl('http://example.test/portfolio', false)).toBe(true)
    expect(isValidWebUrl('https://example.test/portfolio', false)).toBe(true)
  })

  it('rejects userinfo, spaces, backslashes, invalid schemes, missing host, and overly long URLs', () => {
    const invalidUrls = [
      '',
      '   ',
      'https://user:pass@example.test/cv.pdf',
      'https://user@example.test/cv.pdf',
      'https://example.test/my cv.pdf',
      'https://example.test\\cv.pdf',
      'https:///cv.pdf',
      'javascript:alert(1)',
      'ftp://example.test/cv.pdf',
      'file:///etc/passwd',
      `https://example.test/${'a'.repeat(MAX_WEB_URL_LENGTH)}`,
    ]

    for (const url of invalidUrls) {
      expect(isValidWebUrl(url, true), url).toBe(false)
      expect(isValidWebUrl(url, false), url).toBe(false)
    }
  })

  it('accepts a URL at the exact 2,048 character limit', () => {
    const prefix = 'https://example.test/'
    const exactMax = prefix + 'a'.repeat(MAX_WEB_URL_LENGTH - prefix.length)
    expect(exactMax.length).toBe(MAX_WEB_URL_LENGTH)
    expect(isValidWebUrl(exactMax, true)).toBe(true)
  })
})

describe('optionalWebUrl', () => {
  it('accepts empty or whitespace-only input and trims valid URLs', () => {
    const httpsSchema = optionalWebUrl(true)
    expect(httpsSchema.safeParse('')).toEqual({ success: true, data: '' })
    expect(httpsSchema.safeParse('   ')).toEqual({ success: true, data: '' })
    expect(httpsSchema.safeParse('  https://example.test/cv.pdf  ')).toEqual({
      success: true,
      data: 'https://example.test/cv.pdf',
    })
  })

  it('returns clear messages for invalid HTTPS and HTTP/HTTPS inputs', () => {
    const httpsResult = optionalWebUrl(true).safeParse('http://example.test/cv.pdf')
    expect(httpsResult.success).toBe(false)
    if (!httpsResult.success) {
      expect(httpsResult.error.issues[0]?.message).toBe('Enter a valid HTTPS link.')
    }

    const portfolioResult = optionalWebUrl(false).safeParse('javascript:alert(1)')
    expect(portfolioResult.success).toBe(false)
    if (!portfolioResult.success) {
      expect(portfolioResult.error.issues[0]?.message).toBe('Enter a valid HTTP or HTTPS link.')
    }

    const tooLong = optionalWebUrl(true).safeParse(`https://example.test/${'a'.repeat(MAX_WEB_URL_LENGTH)}`)
    expect(tooLong.success).toBe(false)
    if (!tooLong.success) {
      expect(tooLong.error.issues[0]?.message).toBe('Use at most 2,048 characters.')
    }
  })
})
