import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import path from 'node:path'

const require = createRequire(import.meta.url)

/** Runs the pinned local Supabase CLI entrypoint directly with node (cross-platform, no .cmd shell needed). */
export function runSupabaseCli(args: string[]): string {
  const packageDir = path.dirname(require.resolve('supabase/package.json'))
  const entrypoint = path.join(packageDir, 'dist', 'supabase.js')
  return execFileSync(process.execPath, [entrypoint, ...args], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
}

function parseEnvLines(output: string): Record<string, string> {
  const result: Record<string, string> = {}
  const trimmed = output.trim()
  if (trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'string') result[key.toLowerCase()] = value
    }
    return result
  }
  for (const rawLine of output.split(/\r?\n/)) {
    const match = rawLine.match(/^\s*([A-Za-z0-9_.]+)\s*=\s*(.*?)\s*$/)
    if (!match) continue
    let value = match[2]
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    result[match[1].toLowerCase()] = value
  }
  return result
}

/** Loads local Supabase URL and keys from `supabase status -o env` so tests never read .env files. */
export default function setup(): void {
  const raw = runSupabaseCli(['status', '-o', 'env'])
  const vars = parseEnvLines(raw)

  const pick = (...names: string[]): string | undefined => {
    for (const name of names) {
      if (vars[name]) return vars[name]
    }
    return undefined
  }

  const url = pick('api_url', 'api.url', 'supabase_url')
  const anonKey = pick('anon_key', 'auth.anon_key', 'publishable_key', 'auth.publishable_key', 'auth_anon_key')
  const serviceKey = pick('service_role_key', 'auth.service_role_key', 'secret_key', 'auth.secret_key', 'auth_service_role_key')

  if (!url || !anonKey || !serviceKey) {
    throw new Error(
      `Local Supabase keys missing from \`supabase status -o env\` (url=${Boolean(url)}, anon=${Boolean(anonKey)}, service=${Boolean(serviceKey)}). ` +
        'Start the local stack first with `npx supabase start`.',
    )
  }

  process.env.SUPABASE_DB_TEST_URL = url
  process.env.SUPABASE_DB_TEST_ANON_KEY = anonKey
  process.env.SUPABASE_DB_TEST_SERVICE_ROLE_KEY = serviceKey
}
