import { describe, expect, it } from 'vitest'
import { createErrorQuotaFilter, DEFAULT_QUOTA_CONFIG, type QuotaEventLike } from './limit'

type FilterInput = { event: QuotaEventLike; isOnline: boolean }

function messageInput(message: string, isOnline = true): FilterInput {
  return { event: { message }, isOnline }
}

function exceptionInput(type: string, value: string, isOnline = true): FilterInput {
  return { event: { exception: { values: [{ type, value }] } }, isOnline }
}

function repeat(length: number, value: boolean): boolean[] {
  return Array.from({ length }, () => value)
}

describe('createErrorQuotaFilter session cap', () => {
  it('drops the 11th identical error in a session and allows the first 10', () => {
    expect(DEFAULT_QUOTA_CONFIG.sessionCap).toBe(10)
    const filter = createErrorQuotaFilter()

    const results = Array.from({ length: 11 }, () => filter(messageInput('Repeated bug')))

    expect(results.slice(0, 10)).toEqual(repeat(10, false))
    expect(results[10]).toBe(true)
  })

  it('keeps a separate count per distinct error', () => {
    const filter = createErrorQuotaFilter()

    for (let i = 0; i < 10; i++) expect(filter(messageInput('first bug'))).toBe(false)
    expect(filter(messageInput('first bug'))).toBe(true)
    expect(filter(messageInput('second bug'))).toBe(false)
  })

  it('drops the 3rd identical error when a smaller cap is configured', () => {
    const filter = createErrorQuotaFilter({ ...DEFAULT_QUOTA_CONFIG, sessionCap: 2 })

    expect(filter(messageInput('same bug'))).toBe(false)
    expect(filter(messageInput('same bug'))).toBe(false)
    expect(filter(messageInput('same bug'))).toBe(true)
  })
})

describe('createErrorQuotaFilter network and offline drops', () => {
  it('drops network connectivity errors while online', () => {
    const filter = createErrorQuotaFilter()

    expect(filter(exceptionInput('TypeError', 'Failed to fetch'))).toBe(true)
    expect(filter(exceptionInput('NetworkError', 'NetworkError when attempting to fetch resource.'))).toBe(true)
    expect(filter(messageInput('Network request failed'))).toBe(true)
    expect(filter(messageInput('Load failed'))).toBe(true)
  })

  it('drops every error while offline and does not let offline errors consume the cap', () => {
    expect(DEFAULT_QUOTA_CONFIG.dropWhenOffline).toBe(true)
    const filter = createErrorQuotaFilter()

    expect(filter(messageInput('boom', false))).toBe(true)
    for (let i = 0; i < 10; i++) expect(filter(messageInput('x', false))).toBe(true)

    const online = Array.from({ length: 11 }, () => filter(messageInput('x')))

    expect(online.slice(0, 10)).toEqual(repeat(10, false))
    expect(online[10]).toBe(true)
  })
})

describe('createErrorQuotaFilter ignore list', () => {
  it('drops browser extension errors and intentional aborts but keeps real errors', () => {
    const filter = createErrorQuotaFilter()

    expect(filter(messageInput('Uncaught TypeError at chrome-extension://abcdefghijk/content.js'))).toBe(true)
    expect(filter(messageInput('Error thrown in moz-extension://abc/script.js'))).toBe(true)
    expect(filter(exceptionInput('AbortError', 'AbortError: The user aborted a request.'))).toBe(true)
    expect(filter(messageInput('ResizeObserver loop completed with undelivered notifications.'))).toBe(true)

    expect(filter(messageInput('Database transaction failed unexpectedly'))).toBe(false)
    expect(filter(messageInput('Timeout after 5000ms'))).toBe(false)
  })

  it('drops the same noise on every repeated check, so the default patterns are stateless', () => {
    const patterns = [...DEFAULT_QUOTA_CONFIG.ignorePatterns, ...DEFAULT_QUOTA_CONFIG.networkErrorPatterns]
    expect(patterns.some((pattern) => pattern.global)).toBe(false)

    const filter = createErrorQuotaFilter()
    for (let i = 0; i < 20; i++) {
      expect(filter(messageInput('Uncaught TypeError at chrome-extension://abcdefghijk/content.js'))).toBe(true)
    }
  })
})
