export type AppEnv = {
  readonly mode: string
  readonly supabaseUrl: string | undefined
  readonly supabaseAnonKey: string | undefined
  readonly sentryDsn: string | undefined
}

function optionalValue(value: string | undefined): string | undefined {
  const trimmed = value?.trim()
  return trimmed === undefined || trimmed === '' ? undefined : trimmed
}

/**
 * The only module allowed to read `import.meta.env`.
 * Missing variables come back as `undefined` instead of throwing, so a clone without any `.env` file still runs.
 */
export function getEnv(): AppEnv {
  return {
    mode: import.meta.env.MODE,
    supabaseUrl: optionalValue(import.meta.env.VITE_SUPABASE_URL),
    supabaseAnonKey: optionalValue(import.meta.env.VITE_SUPABASE_ANON_KEY),
    sentryDsn: optionalValue(import.meta.env.SENTRY_DSN),
  }
}
