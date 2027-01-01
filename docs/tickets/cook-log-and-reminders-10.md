# Personal notes: table, RLS and add/mark-seen functions

Spec: ../specs/cook-log-and-reminders.md
Depends on: cook-log-and-reminders-01, accounts-and-data-04

## Outcome
Private post-cooking notes live in the `personal_notes` SQL table under owner-only RLS with RPCs to add notes and mark them seen, kept outside the recipe body so they never print or pollute search.

## First test (write it red first)
User B cannot select, update, mark seen, or delete user A's `personal_notes` rows in a Vitest database test against local Supabase (`npm run test:db`).

## Acceptance criteria
- [ ] Migration `supabase/migrations/*_personal_notes.sql` creates `personal_notes` with exact columns: `id uuid primary key default gen_random_uuid()`, `owner_id uuid not null references auth.users(id) on delete cascade`, `recipe_id uuid not null references recipes(id) on delete cascade`, `cook_id uuid null references cook_log(id) on delete set null` (explicitly `on delete set null` so undoing or deleting a cook entry preserves her note text), `text text not null CHECK (length(trim(text)) > 0)`, `created_at timestamptz not null default now()`, and `seen_at timestamptz null` (`null` means unseen)
- [ ] Enable RLS on `personal_notes` with owner-only policies for all four operations: SELECT (`using (owner_id = auth.uid())`), INSERT (`with check (owner_id = auth.uid())`), UPDATE (`using (owner_id = auth.uid()) with check (owner_id = auth.uid())` — permitting editing note text and setting `seen_at`), and DELETE (`using (owner_id = auth.uid())`); Vitest database tests prove user B cannot select, update, mark seen, or delete user A's notes
- [ ] SQL function `add_personal_note(p_recipe_id uuid, p_text text, p_cook_id uuid default null)` runs as `SECURITY INVOKER` under RLS, forces `owner_id = auth.uid()`, rejects blank/whitespace-only `p_text`, verifies `p_recipe_id` belongs to the caller, and when `p_cook_id is not null` explicitly checks `select 1 from public.cook_log where id = p_cook_id and owner_id = auth.uid() and recipe_id = p_recipe_id` raising a clear error if not found so a note can never point to another user's cook entry or a different recipe's cook entry (tested in Vitest database test)
- [ ] SQL function `mark_personal_notes_seen(p_ids uuid[])` runs as `SECURITY INVOKER` under RLS, executes `UPDATE public.personal_notes SET seen_at = now() WHERE id = ANY(p_ids) AND owner_id = auth.uid() AND seen_at IS NULL`, and returns the integer count marked (first call marks N rows, second call marks 0 because already seen)
- [ ] Cascade and isolation verified in Vitest database tests: deleting the linked `cook_log` row sets `personal_notes.cook_id` to null while preserving note text; deleting the recipe or deleting the owner's `auth.users` row cascades `personal_notes` cleanly; no trigger on `personal_notes` ever writes to `recipes.content`, `recipe_drafts.content`, or `recipes.search_text`
- [ ] Account export integration (per `accounts-and-data-04`): adds `'personal_notes'` to `EXPORT_TABLES` in `src/app/settings/exportTables.ts` and adds an export integration test confirming user A's personal note appears only in user A's export JSON and is removed on account deletion

## Likely files
- supabase/migrations/*_personal_notes.sql
- src/app/settings/exportTables.ts
- tests/db/personal_notes.test.ts
- tests/db/export.test.ts

## Estimate
About 220 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
