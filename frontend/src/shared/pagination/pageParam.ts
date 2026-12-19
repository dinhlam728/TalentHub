const MAX_JPA_OFFSET = 2_147_483_647

export function parsePageParam(raw: string | null, size: number): number {
  if (!raw || !/^\d+$/.test(raw) || size <= 0) return 0
  const page = Number(raw)
  if (!Number.isSafeInteger(page)) return 0
  return page * size <= MAX_JPA_OFFSET ? page : 0
}
