import { createServer, type Server } from 'node:http'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * End-to-end transport tests with the REAL, unmocked @sentry/react SDK and the app's real
 * initSentry() / captureException() wrapper. Envelopes are sent over real loopback HTTP
 * to a local server on 127.0.0.1 — nothing ever contacts Sentry's servers.
 */
describe('Sentry real SDK transport over loopback HTTP', () => {
  let server: Server
  let port = 0
  let bodies: Buffer[]

  beforeEach(async () => {
    bodies = []
    vi.resetModules()
    server = createServer((req, res) => {
      res.setHeader('Access-Control-Allow-Origin', '*')
      res.setHeader('Access-Control-Allow-Headers', '*')
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
      if (req.method === 'OPTIONS') {
        res.writeHead(204)
        res.end()
        return
      }
      const chunks: Buffer[] = []
      req.on('data', (chunk) => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
      })
      req.on('end', () => {
        if (req.method === 'POST' && req.url?.includes('/envelope/')) {
          bodies.push(Buffer.concat(chunks))
        }
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end(JSON.stringify({ id: '0'.repeat(32) }))
      })
    })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    const address = server.address()
    if (address === null || typeof address === 'string') throw new Error('Expected TCP address')
    port = address.port
  })

  afterEach(async () => {
    vi.unstubAllEnvs()
    await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())))
  })

  async function loadFreshModules() {
    // Load both after resetModules() so `flush`/`close` operate on the exact same client registry as ./sentry.
    const sdk = await import('@sentry/react')
    const wrapper = await import('./sentry')
    return { sdk, wrapper }
  }

  function parseEnvelopeItems(raw: Buffer): Array<{ type: string; payload: string }> {
    const items: Array<{ type: string; payload: string }> = []
    let pos = 0

    const readLine = (): string => {
      const nl = raw.indexOf(0x0a, pos)
      const end = nl === -1 ? raw.length : nl
      const line = raw.subarray(pos, end).toString('utf8').replace(/\r$/, '')
      pos = nl === -1 ? raw.length : nl + 1
      return line
    }

    readLine() // envelope header line
    while (pos < raw.length) {
      const headerLine = readLine()
      if (headerLine.trim() === '') continue
      const itemHeader = JSON.parse(headerLine) as { type?: string; length?: number }
      let payload: string
      if (typeof itemHeader.length === 'number') {
        // `length` is UTF-8 byte length per Sentry envelope protocol — slice the Buffer, not a JS string.
        payload = raw.subarray(pos, pos + itemHeader.length).toString('utf8')
        pos += itemHeader.length
        while (pos < raw.length && (raw[pos] === 0x0a || raw[pos] === 0x0d)) pos++
      } else {
        payload = readLine()
      }
      items.push({ type: String(itemHeader.type), payload })
    }
    return items
  }

  it('sends zero network requests when no DSN is configured', async () => {
    vi.stubEnv('SENTRY_DSN', '')
    const { sdk, wrapper } = await loadFreshModules()

    wrapper.initSentry()
    wrapper.captureException(new Error('should never leave browser'))
    await new Promise((resolve) => setTimeout(resolve, 200))

    expect(bodies).toHaveLength(0)
    await sdk.close(1000)
  })

  it('sends only scrubbed error event envelopes (no session, report, trace or log items) with a DSN', async () => {
    vi.stubEnv('SENTRY_DSN', `http://public@127.0.0.1:${port}/1`)
    const { sdk, wrapper } = await loadFreshModules()

    wrapper.initSentry()
    window.history.replaceState({}, '', '/recipes/mama-papanasi?title=Papanasi%20cu%20sm%C4%83nt%C3%A2n%C4%83')

    const error = new Error('Save failed for ana.popescu@example.com on /recipes/mama-papanasi')
    wrapper.captureException(error)
    const flushed = await sdk.flush(5000)

    expect(flushed).toBe(true)
    expect(bodies.length).toBeGreaterThan(0)

    const items = bodies.flatMap(parseEnvelopeItems)
    expect(items.length).toBeGreaterThan(0)
    expect(items.every((item) => item.type === 'event')).toBe(true)

    const parsedEvents = items.map((item) => JSON.parse(item.payload) as TransportEvent)
    const serialized = JSON.stringify(parsedEvents)
    expect(serialized).not.toContain('ana.popescu@example.com')
    expect(serialized).not.toContain('mama-papanasi')
    expect(serialized).not.toContain('Papanasi')
    expect(serialized).not.toContain('smântână')

    expect(parsedEvents.some((e) => JSON.stringify(e).includes('[redacted-email]'))).toBe(true)
    for (const event of parsedEvents) {
      expect(event.request?.query_string).toBeUndefined()
      expect(JSON.stringify(event.request?.url ?? '')).not.toContain('mama-papanasi')
      expect(event.extra).toBeUndefined()
      const frames = event.exception?.values?.flatMap((v) => v.stacktrace?.frames ?? []) ?? []
      expect(frames.length).toBeGreaterThan(0)
    }
  })

  it('drops the 11th identical error and network errors on the real HTTP transport', async () => {
    vi.stubEnv('SENTRY_DSN', `http://public@127.0.0.1:${port}/1`)
    const { sdk, wrapper } = await loadFreshModules()

    wrapper.initSentry()
    for (let i = 0; i < 11; i++) wrapper.captureException(new Error('Repeated bug identical message'))
    expect(await sdk.flush(5000)).toBe(true)

    const events = bodies.flatMap(parseEnvelopeItems).filter((item) => item.type === 'event')
    expect(events).toHaveLength(10)

    bodies.length = 0
    wrapper.captureException(new TypeError('Failed to fetch'))
    await sdk.flush(5000)
    await new Promise((resolve) => setTimeout(resolve, 200))

    expect(bodies).toHaveLength(0)
    await sdk.close(1000)
  })
})

type TransportEvent = {
  request?: { url?: string; query_string?: unknown }
  extra?: unknown
  exception?: { values?: Array<{ stacktrace?: { frames?: unknown[] } }> }
}
