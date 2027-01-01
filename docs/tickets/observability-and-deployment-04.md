# Edge Function error wrapper

Spec: ../specs/observability-and-deployment.md
Depends on: observability-and-deployment-01

## Outcome
In M5, Supabase Edge Function handlers report unexpected errors safely without recipe text or PII and return a calm JSON 500 response.

## First test (write it red first)
A wrapped Deno Edge Function handler that throws returns a calm JSON 500 response and sends one scrubbed error report (with recipe text, PII and URLs stripped) without including the request body.

## Acceptance criteria
- [ ] Deno-compatible wrapper in supabase/functions/_shared/withErrors.ts catches unhandled errors in Supabase Edge Function handlers and returns a calm JSON 500 response
- [ ] Reports errors using Deno-compatible @sentry/deno or a tiny fetch envelope sender (never the browser Sentry SDK), verified in the Supabase Edge Function runtime
- [ ] Scrubs recipe text, PII and URL path/query strings from error reports and never logs request bodies or internal details
- [ ] Reads SENTRY_DSN from Supabase function secrets and is a safe no-op when no DSN secret is set
- [ ] Used by every Edge Function handler built in M5

## Likely files
- supabase/functions/_shared/withErrors.ts
- supabase/functions/_shared/withErrors.test.ts
- docs/runbook.md

## Estimate
About 120 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
