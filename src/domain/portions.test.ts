import { describe, expect, it } from 'vitest'
import { DEFAULT_PORTIONS, isValidPortions } from './portions'

describe('portions', () => {
  it('accepts whole and half portion counts', () => {
    expect(isValidPortions(1)).toBe(true)
    expect(isValidPortions(1.5)).toBe(true)
    expect(isValidPortions(2)).toBe(true)
  })

  it('rejects zero, negative and non-finite portion counts', () => {
    expect(isValidPortions(0)).toBe(false)
    expect(isValidPortions(-2)).toBe(false)
    expect(isValidPortions(Number.NaN)).toBe(false)
    expect(isValidPortions(Number.POSITIVE_INFINITY)).toBe(false)
  })

  it('starts a recipe at one portion', () => {
    expect(DEFAULT_PORTIONS).toBe(1)
  })
})
