import { describe, expect, it } from 'vitest'
import { parsePageParam } from './pageParam'

describe('parsePageParam', () => {
  it('parses valid non-negative integer pages within JPA offset bounds', () => {
    expect(parsePageParam('0', 10)).toBe(0)
    expect(parsePageParam('3', 10)).toBe(3)
    expect(parsePageParam('214748364', 10)).toBe(214_748_364)
  })

  it('clamps pages whose offset exceeds Integer.MAX_VALUE to 0', () => {
    expect(parsePageParam('214748365', 10)).toBe(0)
    expect(parsePageParam('2147483647', 10)).toBe(0)
    expect(parsePageParam('107374183', 20)).toBe(0)
    expect(parsePageParam('999999999999999999999', 10)).toBe(0)
  })

  it('returns 0 for missing, negative, non-numeric, or invalid-size inputs', () => {
    expect(parsePageParam(null, 10)).toBe(0)
    expect(parsePageParam('', 10)).toBe(0)
    expect(parsePageParam('-1', 10)).toBe(0)
    expect(parsePageParam('abc', 10)).toBe(0)
    expect(parsePageParam('1.5', 10)).toBe(0)
    expect(parsePageParam('1e2', 10)).toBe(0)
    expect(parsePageParam('2', 0)).toBe(0)
  })
})
