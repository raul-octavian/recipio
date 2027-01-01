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
})
