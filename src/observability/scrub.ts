/** Pure scrubbing of Sentry events: no recipe text, recipe titles in URLs, or email addresses ever leave the browser. */

const REDACTED = '[redacted]'
const REDACTED_EMAIL = '[redacted-email]'

const EMAIL = /("[^"\r\n]{1,64}"|[^\s@<>"'(),;]+)@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.[\p{L}]{2,}/giu
const EMBEDDED_URL = /https?:\/\/[^\s"'<>]+/gi
const RELATIVE_RECIPE_PATH = /\/recipes\/[^\s/?#"')\]]+(?:\?[^\s#"')\]]*)?(?:#[^\s"')\]]*)?/gi
const URL_VALUE = /^(https?:\/\/[^/?#]+)?([^?#]*)(\?[^#]*)?(#.*)?$/i
const SENSITIVE_KEYS = new Set([
  'title',
  'recipetitle',
  'recipename',
  'recipe',
  'content',
  'body',
  'ingredients',
  'steps',
  'notes',
  'note',
  'text',
  'description',
])
const SAFE_QUERY_KEYS = new Set(['v', 'status', 'from', 'review'])
const STATIC_SEGMENTS = new Set([
  'add',
  'settings',
  'recipes',
  'sign-in',
  'organise',
  'ingredients',
  'print',
  'source',
  'retete',
])

function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[-_\s]/g, '')
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function isTitleLikeSegment(segment: string): boolean {
  // Percent-encoded bytes catch URL-encoded Romanian titles (e.g. pl%C4%83cint%C4%83) and spaces.
  return /%[0-9a-f]{2}|\s/i.test(segment) || /\p{Letter}/u.test(segment.replace(/[a-z]/gi, '')) || segment.includes('-')
}

function scrubPath(path: string): string {
  const segments = path.split('/')
  const isRecipes = (index: number) => segments[index]?.toLowerCase() === 'recipes'
  return segments
    .map((segment, index) => {
      if (segment === '') return segment
      if (isRecipes(index - 1)) return REDACTED
      if (isRecipes(index - 2) && segments[index - 1] === REDACTED) {
        return STATIC_SEGMENTS.has(segment.toLowerCase()) ? segment : REDACTED
      }
      return STATIC_SEGMENTS.has(segment.toLowerCase()) || !isTitleLikeSegment(segment) ? segment : REDACTED
    })
    .join('/')
}

function scrubQuery(query: string): string {
  return query
    .replace(/^\?/, '')
    .split('&')
    .map((pair) => {
      const eqIndex = pair.indexOf('=')
      const key = eqIndex === -1 ? pair : pair.slice(0, eqIndex)
      if (key === '') return ''
      const safeKey = SAFE_QUERY_KEYS.has(key) ? key : REDACTED
      return eqIndex === -1 && safeKey === REDACTED ? REDACTED : `${safeKey}=${REDACTED}`
    })
    .join('&')
}

function scrubUrl(value: string): string {
  const match = URL_VALUE.exec(value)
  if (match === null) return value
  const [, origin = '', path = '', query] = match
  const isAbsolute = origin !== ''
  const isPath = !isAbsolute && /^\/[^/\s]/.test(value) && !value.includes(' ')
  if (!isAbsolute && !isPath) return value
  const scrubbedQuery = query === undefined ? '' : `?${scrubQuery(query)}`
  // Hash fragments can hold titles and are never needed for grouping, so drop them.
  return `${origin}${scrubPath(path)}${scrubbedQuery}`
}

function scrubString(value: string): string {
  const withoutEmails = value.replace(EMAIL, REDACTED_EMAIL)
  if (withoutEmails.startsWith('?')) return `?${scrubQuery(withoutEmails)}`
  const standalone = scrubUrl(withoutEmails)
  if (standalone !== withoutEmails) return standalone
  if (/^[^=&\s/?]+=[^&]*(&[^=&\s?]+=[^&]*)*$/.test(withoutEmails)) return scrubQuery(withoutEmails)
  return withoutEmails
    .replace(EMBEDDED_URL, (url) => scrubUrl(url))
    .replace(RELATIVE_RECIPE_PATH, (url) => scrubUrl(url))
}

function scrubValue(value: unknown): unknown {
  if (typeof value === 'string') return scrubString(value)
  if (Array.isArray(value)) return value.map(scrubValue)
  if (isPlainObject(value)) return scrubRecord(value)
  return value
}

function scrubRecord(record: Record<string, unknown>): Record<string, unknown> {
  const scrubbed: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(record)) {
    scrubbed[key] = SENSITIVE_KEYS.has(normalizeKey(key)) ? REDACTED : scrubValue(value)
  }
  return scrubbed
}

function withoutKeys(record: unknown, shouldRemove: (key: string) => boolean): unknown {
  if (!isPlainObject(record)) return record
  const scrubbed: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(record)) {
    if (!shouldRemove(key.toLowerCase())) scrubbed[key] = value
  }
  return scrubbed
}

function keepReadableStacktraces(input: unknown, scrubbed: Record<string, unknown>): void {
  if (!isPlainObject(input) || !isPlainObject(scrubbed.exception)) return
  const inputException = isPlainObject(input.exception) ? input.exception : undefined
  const values = inputException?.values
  if (!Array.isArray(values) || !Array.isArray(scrubbed.exception.values)) return
  const scrubbedValues = scrubbed.exception.values as Array<Record<string, unknown>>
  values.forEach((originalValue, index) => {
    const target = scrubbedValues[index]
    if (!isPlainObject(originalValue) || !isPlainObject(target) || !isPlainObject(originalValue.stacktrace)) return
    const frames = originalValue.stacktrace.frames
    if (!Array.isArray(frames)) return
    // Preserve filenames, functions, lines and source context lines; drop local variable `vars` (can hold recipe text).
    target.stacktrace = {
      ...originalValue.stacktrace,
      frames: frames.map((frame) => {
        if (!isPlainObject(frame)) return frame
        const copy = { ...frame }
        delete copy.vars
        return copy
      }),
    }
  })
}

/**
 * Returns a deep, scrubbed copy of a Sentry event. The input is never mutated.
 * Generic in and out so callers keep their own event shape.
 */
export function scrubEvent<T>(event: T): T {
  if (!isPlainObject(event)) return event
  const scrubbed = scrubRecord(event)
  const { request, user } = scrubbed
  if (isPlainObject(request)) {
    const stripped = withoutKeys(request, (key) => key === 'data' || key === 'cookies')
    if (isPlainObject(stripped)) {
      const next: Record<string, unknown> = {
        ...stripped,
        headers: withoutKeys(request.headers, (key) => key === 'authorization' || key === 'cookie'),
      }
      // Non-string query_string shapes (records / pair arrays) are dropped rather than risk unscrubbed keys.
      if (typeof request.query_string === 'string') {
        next.query_string = scrubQuery(request.query_string)
      } else {
        delete next.query_string
      }
      scrubbed.request = next
    } else {
      scrubbed.request = stripped
    }
  }
  if ('user' in scrubbed) {
    scrubbed.user = withoutKeys(user, (key) => key === 'email' || key === 'username' || key === 'ip_address')
  }
  keepReadableStacktraces(event, scrubbed)
  delete scrubbed.originalException
  return scrubbed as T
}
