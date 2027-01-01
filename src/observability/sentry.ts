import * as Sentry from '@sentry/react'
import type { ExhaustiveDataCollection } from '@sentry/react'
import type { RootOptions } from 'react-dom/client'
import { getEnv } from '../env'
import { createErrorQuotaFilter, DEFAULT_QUOTA_CONFIG, type QuotaEventLike } from './limit'
import { scrubEvent } from './scrub'

type InitOptions = NonNullable<Parameters<typeof Sentry.init>[0]>
type Integration = Extract<InitOptions['integrations'], unknown[]>[number]

/**
 * Explicit per-category privacy limits for Sentry SDK v11 (`satisfies` fails typecheck if a future SDK adds a category).
 * Stricter than v10's `sendDefaultPii: false`: query params, headers and stack-frame variables are also never collected.
 */
export const STRICT_DATA_COLLECTION = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  hostName: false,
  stackFrameVariables: false,
  frameContextLines: 5,
} satisfies ExhaustiveDataCollection

let initialized = false
let rootErrorHandler: ReturnType<typeof Sentry.reactErrorHandler> | undefined
let quotaFilter: ((input: { event: QuotaEventLike; isOnline: boolean }) => boolean) | undefined

/**
 * Starts Sentry error reporting, and only when `SENTRY_DSN` is configured.
 * Errors only: tracing, session replay, feedback, console breadcrumbs and session tracking stay off.
 * Without a DSN nothing is initialised and capture functions are strict no-ops.
 */
export function initSentry(): void {
  if (initialized) return
  const environment = getEnv()
  if (environment.sentryDsn === undefined) return

  // One filter per session, so the cap counts every captured event exactly once.
  quotaFilter = createErrorQuotaFilter(DEFAULT_QUOTA_CONFIG)

  Sentry.init({
    dsn: environment.sentryDsn,
    environment: environment.mode,
    dataCollection: STRICT_DATA_COLLECTION,
    tracesSampleRate: undefined,
    tracePropagationTargets: [],
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
    sendClientReports: false,
    integrations: (defaults: Integration[]) =>
      // Dedupe is excluded because it already drops consecutive identical errors silently on the wire,
      // which would hide how many events we really send. Our session cap in limit.ts handles repeat
      // suppression explicitly instead.
      defaults.filter((integration) => !/tracing|replay|feedback|^console$|browsersession|^dedupe$/i.test(integration.name)),
    // Returning null drops the event before the SDK serialises or sends it, and covers global handlers,
    // React root errors and captureException alike, with exactly one quota count per event.
    beforeSend: (event) => {
      const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false
      if (quotaFilter && quotaFilter({ event, isOnline })) return null
      return scrubEvent(event)
    },
  })
  rootErrorHandler = Sentry.reactErrorHandler()
  initialized = true
}

/** Reports an unexpected error. Does nothing until `initSentry()` has run with a DSN. */
export function captureException(error: unknown): void {
  if (!initialized) return
  Sentry.captureException(error)
}

/**
 * React 19 `createRoot` root error options.
 * Without a configured DSN we return `{}` so React's built-in default handling (console + global error event)
 * stays completely intact — passing no-op callbacks would swallow uncaught errors when Sentry is off.
 * onCaughtError is never set here so our ErrorBoundary reports caught render errors once.
 */
export function getRootErrorHandlers(): Pick<RootOptions, 'onUncaughtError' | 'onRecoverableError'> {
  if (!initialized || rootErrorHandler === undefined) return {}
  const handler = rootErrorHandler
  return {
    onUncaughtError: (error, errorInfo) => handler(error, errorInfo),
    onRecoverableError: (error, errorInfo) => handler(error, errorInfo),
  }
}
