# React error boundary with a friendly fallback

Spec: ../specs/observability-and-deployment.md
Depends on: observability-and-deployment-01

## Outcome
A crashing screen shows a calm full-screen fallback and reports the scrubbed error once to Sentry.

## First test (write it red first)
In Vitest (jsdom), a child that throws renders the calm full-screen fallback with a Reload button, hides technical details, and calls the scrubbed Sentry reporter once.

## Acceptance criteria
- [ ] React error boundary at src/observability/ErrorBoundary.tsx renders a calm full-screen fallback with a Reload button
- [ ] Fallback shows no technical details (no stack traces, raw error text or recipe content)
- [ ] Reports the scrubbed error once to Sentry through the src/observability/sentry.ts wrapper
- [ ] Does not swallow handled application errors such as failed saves (those show their own inline messages)

## Likely files
- src/observability/ErrorBoundary.tsx
- src/observability/ErrorBoundary.test.tsx

## Estimate
About 120 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
