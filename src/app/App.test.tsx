import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AppEnv } from '../env'
import { en } from '../strings/en'
import { App } from './App'

const { getEnvMock } = vi.hoisted(() => ({ getEnvMock: vi.fn<() => AppEnv>() }))

// App must read its environment through src/env.ts, so mocking that module drives what it renders.
vi.mock('../env', () => ({ getEnv: getEnvMock }))

const unconfiguredEnv: AppEnv = {
  mode: 'test',
  supabaseUrl: undefined,
  supabaseAnonKey: undefined,
  sentryDsn: undefined,
}
const configuredEnv: AppEnv = {
  mode: 'test',
  supabaseUrl: 'https://example.supabase.co',
  supabaseAnonKey: 'anon-key',
  sentryDsn: undefined,
}

describe('App', () => {
  beforeEach(() => {
    getEnvMock.mockReset()
  })

  it('renders the app title and tagline from the English strings', () => {
    getEnvMock.mockReturnValue(unconfiguredEnv)

    render(<App />)

    expect(screen.getByRole('heading', { level: 1, name: en.appTitle })).toBeInTheDocument()
    expect(screen.getByText(en.appTagline)).toBeInTheDocument()
  })

  it('says the backend is not configured when env has no Supabase values', () => {
    getEnvMock.mockReturnValue(unconfiguredEnv)

    render(<App />)

    expect(screen.getByText(en.backendNotConfigured)).toBeInTheDocument()
  })

  it('says the backend is configured when env has Supabase values', () => {
    getEnvMock.mockReturnValue(configuredEnv)

    render(<App />)

    expect(screen.getByText(en.backendConfigured)).toBeInTheDocument()
    expect(getEnvMock).toHaveBeenCalled()
  })
})
