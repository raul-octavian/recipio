import { afterEach, describe, expect, it, vi } from 'vitest'
import { getEnv } from './env'

describe('getEnv', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns undefined for missing or blank Supabase variables without throwing', () => {
    vi.stubEnv('VITE_SUPABASE_URL', undefined)
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '   ')

    const environment = getEnv()

    expect(environment.supabaseUrl).toBeUndefined()
    expect(environment.supabaseAnonKey).toBeUndefined()
    expect(typeof environment.mode).toBe('string')
  })

  it('returns trimmed Supabase variables when set', () => {
    vi.stubEnv('VITE_SUPABASE_URL', '  https://example.supabase.co  ')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-key')

    const environment = getEnv()

    expect(environment.supabaseUrl).toBe('https://example.supabase.co')
    expect(environment.supabaseAnonKey).toBe('anon-key')
  })

  it('returns the trimmed Sentry DSN when set', () => {
    vi.stubEnv('SENTRY_DSN', '  https://publickey@o1.ingest.de.sentry.io/1  ')

    const environment = getEnv()

    expect(environment.sentryDsn).toBe('https://publickey@o1.ingest.de.sentry.io/1')
  })

  it('returns undefined for a missing or blank Sentry DSN without throwing', () => {
    vi.stubEnv('SENTRY_DSN', undefined)
    expect(getEnv().sentryDsn).toBeUndefined()

    vi.stubEnv('SENTRY_DSN', '   ')
    expect(getEnv().sentryDsn).toBeUndefined()
  })

  it('never exposes SENTRY_AUTH_TOKEN through the environment', () => {
    vi.stubEnv('SENTRY_DSN', undefined)
    vi.stubEnv('SENTRY_AUTH_TOKEN', 'sntrys_super_secret_token')

    const environment = getEnv()

    expect(environment.sentryDsn).toBeUndefined()
    expect(JSON.stringify(environment)).not.toContain('sntrys_super_secret_token')
    expect(Object.values(environment)).not.toContain('sntrys_super_secret_token')
  })
})
