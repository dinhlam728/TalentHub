export const MAX_WEB_URL_LENGTH = 2048

export function isValidWebUrl(value: string, httpsOnly: boolean): boolean {
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > MAX_WEB_URL_LENGTH) return false
  if (!/^https?:\/\/[^/]/i.test(trimmed) || /[\s\\]/.test(trimmed)) return false
  try {
    const url = new URL(trimmed)
    return (url.protocol === 'https:' || (!httpsOnly && url.protocol === 'http:'))
      && !url.username && !url.password
  } catch {
    return false
  }
}
