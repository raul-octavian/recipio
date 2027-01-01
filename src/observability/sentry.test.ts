import type { ErrorEvent } from '@sentry/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AppEnv } from '../env'

const sentryMocks = vi.hoisted(() => ({
  init: vi.fn(),
  captureException: vi.fn(),
  reactErrorHandler: vi.fn(),
  reactRootHandler: vi.fn(),
  getEnv: vi.fn<() => AppEnv>(),
}))

vi.mock('@sentry/react', () => ({
  init: sentryMocks.init,
  captureException: sentryMocks.captureException,
  reactErrorHandler: sentryMocks.reactErrorHandler,
}))

// The wrapper must read its configuration through src/env.ts, so a mocked env drives whether Sentry is on.
vi.mock('../env', () => ({ getEnv: sentryMocks.getEnv }))

type InitOptions = {
  dsn?: string
  environment?: string
  sendDefaultPii?: boolean
  dataCollection?: Record<string, unknown>
  tracesSampleRate?: number
  tracesSampler?: unknown
  tracePropagationTargets?: unknown
  sendClientReports?: boolean
  replaysSessionSampleRate?: number
  replaysOnErrorSampleRate?: number
  integrations?: unknown
  beforeSend?: (event: ErrorEvent) => ErrorEvent | null
}

const dsn = 'https://key@o1.ingest.de.sentry.io/1'
const noDsnEnv: AppEnv = { mode: 'test', supabaseUrl: undefined, supabaseAnonKey: undefined, sentryDsn: undefined }
const withDsnEnv: AppEnv = { ...noDsnEnv, sentryDsn: dsn }

async function loadSentryModule() {
  vi.resetModules()
  return import('./sentry')
}

function initOptions(): InitOptions {
  const call = sentryMocks.init.mock.calls[0]
  expect(call).toBeDefined()
  return call[0] as InitOptions
}

beforeEach(() => {
  sentryMocks.init.mockReset()
  sentryMocks.captureException.mockReset()
  sentryMocks.reactRootHandler.mockReset()
  sentryMocks.reactErrorHandler.mockReset().mockReturnValue(sentryMocks.reactRootHandler)
  sentryMocks.getEnv.mockReset()
})

describe('sentry without a DSN', () => {
  it('does not initialise Sentry', async () => {
    sentryMocks.getEnv.mockReturnValue(noDsnEnv)
    const { initSentry } = await loadSentryModule()

    initSentry()

    expect(sentryMocks.init).not.toHaveBeenCalled()
  })

  it('makes captureException a strict no-op and preserves React default root handlers after initSentry', async () => {
    sentryMocks.getEnv.mockReturnValue(noDsnEnv)
    const { initSentry, captureException, getRootErrorHandlers } = await loadSentryModule()

    initSentry()
    captureException(new Error('x'))
    const rootHandlers = getRootErrorHandlers()

    // Empty options object => createRoot keeps React's native console/reportGlobalError behavior.
    expect(rootHandlers).toEqual({})
    expect(sentryMocks.init).not.toHaveBeenCalled()
    expect(sentryMocks.captureException).not.toHaveBeenCalled()
  })

  it('does nothing when captureException or root handlers are read before initSentry', async () => {
    sentryMocks.getEnv.mockReturnValue(withDsnEnv)
    const { captureException, getRootErrorHandlers } = await loadSentryModule()

    captureException(new Error('x'))
    expect(getRootErrorHandlers()).toEqual({})

    expect(sentryMocks.init).not.toHaveBeenCalled()
    expect(sentryMocks.captureException).not.toHaveBeenCalled()
    expect(sentryMocks.reactRootHandler).not.toHaveBeenCalled()
  })
})

describe('sentry with a DSN', () => {
  it('initialises Sentry exactly once with strict dataCollection and errors-only options', async () => {
    sentryMocks.getEnv.mockReturnValue(withDsnEnv)
    const { initSentry } = await loadSentryModule()

    initSentry()
    initSentry()

    expect(sentryMocks.init).toHaveBeenCalledTimes(1)
    const options = initOptions()
    expect(options.dsn).toBe(dsn)
    expect(options.environment).toBe('test')
    expect(options.sendDefaultPii).toBeUndefined()
    expect(options.dataCollection).toMatchObject({
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      graphQL: { document: false, variables: false },
      genAI: { inputs: false, outputs: false },
      databaseQueryData: false,
      queues: false,
      stackFrameVariables: false,
    })
    // Tracing must be genuinely off: no tracesSampleRate/tracesSampler and no tracing integration.
    expect(options.tracesSampleRate).toBeUndefined()
    expect(options.tracesSampler).toBeUndefined()
    expect(options.tracePropagationTargets).toEqual([])
    expect(options.sendClientReports).toBe(false)
    expect(options.replaysSessionSampleRate).toBe(0)
    expect(options.replaysOnErrorSampleRate).toBe(0)
    expect(typeof options.beforeSend).toBe('function')
  })

  it('drops tracing, replay, feedback, console-breadcrumb and session integrations and keeps error integrations', async () => {
    sentryMocks.getEnv.mockReturnValue(withDsnEnv)
    const { initSentry } = await loadSentryModule()
    initSentry()

    const defaults = [
      { name: 'Breadcrumbs' },
      { name: 'GlobalHandlers' },
      { name: 'LinkedErrors' },
      { name: 'BrowserTracing' },
      { name: 'Replay' },
      { name: 'Feedback' },
      { name: 'Console' },
      { name: 'BrowserSession' },
      { name: 'Dedupe' },
    ]
    const integrations = initOptions().integrations
    const result =
      typeof integrations === 'function'
        ? (integrations as (value: typeof defaults) => typeof defaults)(defaults)
        : (integrations as typeof defaults)

    expect(result.map((integration) => integration.name)).toEqual([
      'Breadcrumbs',
      'GlobalHandlers',
      'LinkedErrors',
    ])
  })

  it('forwards captureException to Sentry once initialised', async () => {
    sentryMocks.getEnv.mockReturnValue(withDsnEnv)
    const { initSentry, captureException } = await loadSentryModule()

    initSentry()
    const error = new Error('x')
    captureException(error)

    expect(sentryMocks.captureException).toHaveBeenCalledTimes(1)
    expect(sentryMocks.captureException).toHaveBeenCalledWith(error)
  })

  it('wires React 19 root errors through Sentry.reactErrorHandler with componentStack context', async () => {
    sentryMocks.getEnv.mockReturnValue(withDsnEnv)
    const { initSentry, getRootErrorHandlers } = await loadSentryModule()

    initSentry()
    expect(sentryMocks.reactErrorHandler).toHaveBeenCalledTimes(1)

    const rootHandlers = getRootErrorHandlers()
    expect(typeof rootHandlers.onUncaughtError).toBe('function')
    expect(typeof rootHandlers.onRecoverableError).toBe('function')
    expect('onCaughtError' in rootHandlers).toBe(false)

    const error = new Error('render crash')
    const errorInfo = { componentStack: '\n    at RecipeView\n    at App' }
    rootHandlers.onUncaughtError?.(error, errorInfo)

    expect(sentryMocks.reactRootHandler).toHaveBeenCalledTimes(1)
    expect(sentryMocks.reactRootHandler).toHaveBeenCalledWith(error, errorInfo)
  })

  it('scrubs the event in beforeSend without mutating the original', async () => {
    sentryMocks.getEnv.mockReturnValue(withDsnEnv)
    const { initSentry } = await loadSentryModule()
    initSentry()
    const beforeSend = initOptions().beforeSend
    expect(beforeSend).toBeDefined()

    const original = {
      type: undefined,
      message: 'Failed for ana.popescu@example.com',
      request: { url: 'https://recipio.app/recipes/mama-papanasi?title=Papanasi' },
      extra: { content: 'Amesteca faina cu ouale si laptele' },
    } as unknown as ErrorEvent
    const snapshot = structuredClone(original)

    const scrubbed = beforeSend?.(original) as unknown as Record<string, unknown>
    const serialized = JSON.stringify(scrubbed)

    expect(scrubbed).not.toBeNull()
    expect(serialized).not.toContain('ana.popescu@example.com')
    expect(serialized).not.toContain('mama-papanasi')
    expect(serialized).not.toContain('Amesteca faina')
    expect(original).toEqual(snapshot)
  })
})

describe('sentry quota protection', () => {
  async function initBeforeSend() {
    sentryMocks.getEnv.mockReturnValue(withDsnEnv)
    const { initSentry } = await loadSentryModule()
    initSentry()
    const beforeSend = initOptions().beforeSend
    expect(beforeSend).toBeDefined()
    if (beforeSend === undefined) throw new Error('beforeSend missing')
    return beforeSend
  }

  function messageEvent(message: string): ErrorEvent {
    return { type: undefined, message } as unknown as ErrorEvent
  }

  it('drops the 11th identical error event in a session', async () => {
    const beforeSend = await initBeforeSend()
    const event = messageEvent('boom')

    const results = Array.from({ length: 11 }, () => beforeSend(event))

    expect(results.filter((result) => result !== null)).toHaveLength(10)
    expect(results[10]).toBeNull()
  })

  it('drops network errors, extension noise and errors captured while offline', async () => {
    const beforeSend = await initBeforeSend()

    expect(beforeSend(messageEvent('Failed to fetch'))).toBeNull()
    expect(
      beforeSend({
        type: undefined,
        exception: { values: [{ type: 'NetworkError', value: 'NetworkError when attempting to fetch resource.' }] },
      } as unknown as ErrorEvent),
    ).toBeNull()
    expect(beforeSend(messageEvent('Uncaught TypeError at chrome-extension://abcdefghijk/content.js'))).toBeNull()

    const onLine = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    try {
      expect(beforeSend(messageEvent('Ordinary error while offline'))).toBeNull()
    } finally {
      onLine.mockRestore()
    }
  })

  it('still scrubs events that pass the quota check', async () => {
    const beforeSend = await initBeforeSend()

    const scrubbed = beforeSend(messageEvent('Save failed for ana.popescu@example.com'))

    expect(scrubbed).not.toBeNull()
    expect(JSON.stringify(scrubbed)).not.toContain('ana.popescu@example.com')
  })
})
