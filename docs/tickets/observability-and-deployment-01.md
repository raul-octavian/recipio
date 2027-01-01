# Sentry wrapper: init, no-op without a DSN, privacy scrubber

Spec: ../specs/observability-and-deployment.md
Depends on: foundation-01

## Outcome
Errors can be reported to Sentry safely through a thin wrapper, and nothing is sent unless a DSN is configured.

## First test (write it red first)
With no DSN configured, init does nothing and capture is a no-op; the pure scrub function in src/observability/scrub.ts removes an email address, recipe text, and a recipe title appearing in a URL path or query string.

## Acceptance criteria
- [x] Initialise Sentry only when SENTRY_DSN is configured; errors only (no session replay, performance tracing off); app works normally and sends nothing without a DSN
- [x] Restrictive `dataCollection` set on Sentry init (`userInfo: false`, `cookies: false`, `httpHeaders: false`, `httpBodies: []`, `urlQueryParams: false`, `stackFrameVariables: false`; SDK v11 replacement for removed `sendDefaultPii: false`)
- [x] Pure scrub function in src/observability/scrub.ts removes recipe text, email addresses, and URL path/query recipe-title leakage before any event is sent
- [ ] Manual Sentry organisation (EU / Frankfurt region), project, DSN secret and "new issue" email alert created per docs/runbook.md (owner: Raul — manual step)
- [x] Thin wrapper module in src/observability/sentry.ts so Vitest can mock it, with scrub.ts and sentry.ts unit-tested in Vitest

## Likely files
- src/observability/sentry.ts
- src/observability/scrub.ts
- src/observability/sentry.test.ts
- src/observability/scrub.test.ts
- docs/runbook.md

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
