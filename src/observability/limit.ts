/**
 * Pure quota protection for the free Sentry tier: no Sentry SDK, no React, no DOM access.
 * Decides which error events are dropped before they are ever serialised and sent.
 */

export type QuotaConfig = {
  /** Maximum number of identical errors sent per session. The (cap + 1)th identical error is dropped. */
  sessionCap: number
  /** Known noise that never leaves the browser (extension errors, intentional aborts). Never uses session cap. */
  ignorePatterns: RegExp[]
  /** Connectivity noise that never leaves the browser. Never uses session cap. */
  networkErrorPatterns: RegExp[]
  /** When true, nothing is sent while the device is offline. Never uses session cap. */
  dropWhenOffline: boolean
}

export const DEFAULT_QUOTA_CONFIG: QuotaConfig = {
  sessionCap: 10,
  // No `g` flag on any pattern: `.test` must stay stateless across repeated calls.
  ignorePatterns: [
    /chrome-extension:\/\//i,
    /moz-extension:\/\//i,
    /safari-extension:\/\//i,
    /ResizeObserver loop/i,
    /AbortError/i,
    /aborted a request/i,
    /user aborted/i,
    /signal is aborted/i,
    /operation was aborted/i,
  ],
  networkErrorPatterns: [
    /Failed to fetch/i,
    /NetworkError/i,
    /Network request failed/i,
    /Load failed/i,
    /ERR_INTERNET_DISCONNECTED/,
    /network connection was lost/i,
  ],
  dropWhenOffline: true,
}

/**
 * Minimal structural view of a Sentry error event, so the real `ErrorEvent` handed to `beforeSend`
 * is directly assignable here without importing the SDK into this module.
 */
export type QuotaEventLike = {
  message?: string
  exception?: { values?: Array<{ type?: string; value?: string }> }
}

function searchableText(event: QuotaEventLike): string {
  const exceptionText = event.exception?.values?.map((value) => `${value.type ?? ''} ${value.value ?? ''}`) ?? []
  return [event.message ?? '', ...exceptionText].filter(Boolean).join(' ')
}

function fingerprintOf(event: QuotaEventLike): string {
  const first = event.exception?.values?.[0]
  const type = first?.type ?? ''
  const value = first?.value ?? ''
  if (type !== '' || value !== '') return `${type}:${value}`
  return event.message ?? ''
}

/**
 * Returns a filter that answers `true` for "drop this event". One closure per session keeps
 * exactly one count per identical error, no matter how many code paths captured it.
 */
export function createErrorQuotaFilter(
  config: QuotaConfig = DEFAULT_QUOTA_CONFIG,
): (input: { event: QuotaEventLike; isOnline: boolean }) => boolean {
  const counts = new Map<string, number>()

  return ({ event, isOnline }) => {
    if (config.dropWhenOffline && !isOnline) return true
    const text = searchableText(event)
    if (config.networkErrorPatterns.some((pattern) => pattern.test(text))) return true
    if (config.ignorePatterns.some((pattern) => pattern.test(text))) return true
    const fingerprint = fingerprintOf(event)
    const count = (counts.get(fingerprint) ?? 0) + 1
    counts.set(fingerprint, count)
    return count > config.sessionCap
  }
}
