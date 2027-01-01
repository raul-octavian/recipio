import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const require = createRequire(import.meta.url)
const packageDir = path.dirname(require.resolve('supabase/package.json'))
const entrypoint = path.join(packageDir, 'dist', 'supabase.js')

function runCli(args) {
  return execFileSync(process.execPath, [entrypoint, ...args], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
}

// Guard: require the local Docker stack to be running on loopback before reading schema types.
const statusRaw = runCli(['status', '-o', 'env'])
const apiLine = statusRaw.split(/\r?\n/).find((line) => /^API_URL\s*=/.test(line.trim())) ?? ''
const apiUrl = (apiLine.split('=')[1] ?? '').trim().replace(/^["']|["']$/g, '')
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:|\/)/.test(apiUrl)) {
  throw new Error(`Refusing to generate types: local Supabase API URL not on loopback (got "${apiUrl}"). Run \`npx supabase start\` first.`)
}

// CLI 3.8.0: local is the default target (never pass --remote); --lang typescript writes TS to stdout.
const output = execFileSync(
  process.execPath,
  [entrypoint, 'gen', 'types', '--lang', 'typescript', '--schema', 'public', '--output-format', 'text'],
  { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, stdio: ['ignore', 'pipe', 'inherit'] },
)

if (!output.includes('export type Database')) {
  throw new Error('Unexpected `supabase gen types` output — refusing to overwrite src/db/types.ts')
}

mkdirSync('src/db', { recursive: true })
writeFileSync('src/db/types.ts', output.trimEnd() + '\n', 'utf8')
console.log('Wrote src/db/types.ts from the local Supabase database.')
