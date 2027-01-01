# AI action counter: table and function

Spec: ../specs/ai-help.md
Depends on: foundation-03

## Outcome
Every AI model call is counted per user per UTC month, in a table the browser may only read, and one atomic SQL function that Edge Functions call as service_role increments the count.

## First test (write it red first)
In a Vitest database test against local Supabase, calling the increment function twice for user A gives count 2 for the current UTC month; a second signed-in user B can neither read user A row nor increment it, and a direct INSERT or UPDATE from an authenticated client is rejected.

## Acceptance criteria
- [ ] Migration `supabase/migrations/*_ai_usage.sql` creates table `ai_action_counts` with `owner_id uuid not null references auth.users(id) on delete cascade`, `month date not null` (the first day of the UTC month), `action_count integer not null default 0`, and primary key `(owner_id, month)` - exactly one counter row per user per month
- [ ] RLS is enabled on `ai_action_counts`; an authenticated user can SELECT only rows where `owner_id = auth.uid()`
- [ ] INSERT, UPDATE and DELETE are revoked from `anon` and `authenticated` browser clients: the counter is mutated ONLY through the SQL function, whose EXECUTE privilege is revoked from `public`, `anon` and `authenticated` and granted to `service_role` (the Edge Function service-role client). A browser RPC increment is forbidden, so a user cannot reset, lower or avoid the meter
- [ ] `increment_ai_action_count(p_user_id uuid)` (SECURITY DEFINER with a pinned `search_path`) performs one atomic upsert: insert `(p_user_id, current UTC month start, 1)` and on conflict `(owner_id, month)` set `action_count = action_count + 1`, returning the new count - no read-modify-write race
- [ ] The month key is the first day of the current UTC month (`date_trunc('month', now() at time zone 'UTC')::date`); the count resets naturally because a new month is a new row, so there is no cron reset job and no deleting of old months
- [ ] UTC is the stated month boundary: the visible label is "AI actions this month" and the helper text is "Resets on the 1st (UTC)"; `ai-help-02` renders exactly that same label and helper string
- [ ] Every model call attempt that costs provider tokens is counted: Edge Functions increment BEFORE calling the model provider, so a provider failure or an invalid-schema answer after the request is still counted and cannot be used as a free retry (once per call, including a single schema-repair retry)
- [ ] The monthly limit stays a config value and no limit is enforced for her in this release; a clear message at a limit arrives with limits and paid tiers later
- [ ] Vitest database tests (`npm run test:db`, two signed-in clients) cover: user B cannot read or increment user A counter, a direct INSERT/UPDATE/DELETE by an authenticated client is denied, incrementing twice yields 2, and a different month key starts a fresh row at 1 (inject the month timestamp or test both month keys)

## Likely files
- supabase/migrations/*_ai_usage.sql
- tests/db/ai_usage.test.ts

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
