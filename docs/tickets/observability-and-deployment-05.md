# Protect the free error quota

Spec: ../specs/observability-and-deployment.md
Depends on: observability-and-deployment-01

## Outcome
One noisy bug or going offline cannot use up the free Sentry error quota (~5,000/month).

## First test (write it red first)
In Vitest, the 11th identical error in a session is dropped, and a "Failed to fetch" / "NetworkError" error (or any error while offline) is dropped and never sent to Sentry.

## Acceptance criteria
- [x] Per-session cap drops repeated identical errors after the configured limit
- [ ] Ignore list drops known noise (for example browser extension errors and intentional aborts)
- [ ] Offline and network connectivity errors ("Failed to fetch", "NetworkError", or when offline) are dropped and never sent to Sentry (verified with a Vitest test)
- [ ] Errors only: session replay and performance tracing stay disabled to protect the free ~5,000/month quota
- [ ] Cap, ignore list and offline-drop rules are config values wired into the Sentry wrapper

## Likely files
- src/observability/limit.ts
- src/observability/limit.test.ts
- src/observability/sentry.ts

## Estimate
About 100 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
