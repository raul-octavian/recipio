# cook_log table, RLS, logging and rating functions

Spec: ../specs/cook-log-and-reminders.md
Depends on: drafts-and-saving-01, accounts-and-data-04

## Outcome
The `cook_log` table, owner-only RLS policies, idempotent `add_cook_log` RPC and hardened `rate_cook_log` RPC exist, and `cook_log` is registered in account JSON export and cascade deletion.

## First test (write it red first)
User B cannot read or add a score to user A's `cook_log` entries in a Vitest database test against local Supabase (`npm run test:db`).

## Acceptance criteria
- [ ] Migration `supabase/migrations/*_cook_log.sql` creates `cook_log` with exact columns: `id uuid primary key` (supplied by the client via UUID factory such as `newCookLogId()` so offline retries are idempotent), `owner_id uuid not null references auth.users(id) on delete cascade`, `recipe_id uuid not null references recipes(id) on delete cascade`, `created_at timestamptz not null default now()` (cook timestamp), `source text not null default 'manual' CHECK (source in ('manual', 'qr'))`, `score integer null CHECK (score between 1 and 5)`, and `rate_snoozed_until timestamptz null` (included from day one so the rate-later prompt tickets need no extra column migration); `cook_log` has no note column, and a Vitest database check confirms the column list does not include a note column
- [ ] Indexes created in the same migration: `(owner_id, recipe_id, created_at desc)` for cook history, counts, averages and due-rate lookup, plus a non-unique index `(recipe_id, source, created_at)` for fast QR daily dedupe lookup (atomic QR daily check belongs to `cook-log-and-reminders-05`)
- [ ] Enable RLS on `cook_log` with owner-only SELECT (`using (owner_id = auth.uid())`) and INSERT (`with check (owner_id = auth.uid())`), and a narrow owner-only DELETE policy (`using (owner_id = auth.uid())`) used only for Undo and explicit user actions (never automatic background deletion); revoke direct table UPDATE from `authenticated` so event fields (`recipe_id`, `created_at`, `source`) are immutable after insert
- [ ] SQL function `add_cook_log(p_id uuid, p_recipe_id uuid, p_created_at timestamptz default now(), p_source text default 'manual')` runs as `SECURITY INVOKER` under RLS, always forces `owner_id = auth.uid()` inside SQL regardless of caller input, and runs `INSERT ... ON CONFLICT (id) DO NOTHING` returning whether a new row was inserted so offline retries and double-clicks never create duplicates
- [ ] SQL function `rate_cook_log(p_id uuid, p_score integer)` runs as `SECURITY DEFINER` with hardened `SET search_path = ''` and fully qualified object names, verifies `auth.uid() = owner_id`, validates `p_score is null or p_score between 1 and 5` (allowing clearing a score to null as well as setting 1 to 5), updates ONLY the `score` column, and returns the updated row
- [ ] Account export integration (per `accounts-and-data-04`): adds `'cook_log'` to the exported per-user table registry `EXPORT_TABLES` in `src/app/settings/exportTables.ts` and adds an export integration test verifying an owner's `cook_log` row appears in export JSON while user B's rows do not
- [ ] Account delete cascade verified in Vitest database test: deleting the owner's `auth.users` row (and compatibility with `delete_account()` from `accounts-and-data-06`) cascades away all of that user's `cook_log` rows with zero orphan rows while leaving user B's rows untouched; optional `CookLogId` branded ID may be added in `src/domain/ids.ts` per ADR 0002 (never serialized into RPC arguments)

## Likely files
- supabase/migrations/*_cook_log.sql
- src/app/settings/exportTables.ts
- tests/db/cook_log.test.ts
- tests/db/export.test.ts

## Estimate
About 220 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
