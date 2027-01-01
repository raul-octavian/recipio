# Local Supabase with a first RLS test in Vitest

Spec: ../specs/foundation.md
Depends on: foundation-01

## Outcome
`supabase start` gives a local database, auth and storage, one Vitest database test passes locally, and CI runs Vitest database tests against local Supabase on every PR from this ticket onward.

## First test (write it red first)
User B cannot read user A’s profile in a Vitest database test against local Supabase (red before the RLS policy exists).

## Acceptance criteria
- [x] supabase/config.jsonc committed (native config format of pinned Supabase CLI 3.8.0) and Supabase CLI version pinned in package.json
- [ ] First migration: profiles table with RLS enabled; supabase/seed.sql committed
- [ ] Vitest database tests (`npm run test:db`) run against local Supabase with two signed-in clients and prove RLS
- [ ] Scripts db:reset, db:types, test:db configured; generated types committed
- [ ] CI workflow updated so every PR runs Vitest database tests against local Supabase (required and blocking from this ticket onward)

## Likely files
- supabase/config.jsonc
- supabase/migrations/
- supabase/seed.sql
- src/db/types.ts
- tests/db/profiles.test.ts
- .github/workflows/ci.yml
- package.json

## Estimate
About 180 lines excluding generated types. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
