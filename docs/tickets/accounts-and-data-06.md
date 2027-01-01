# Delete account and all data

Spec: ../specs/accounts-and-data.md
Depends on: accounts-and-data-02, images-02

## Outcome
After two explicit confirmations the user's Storage images are removed through the Storage API, a SQL RPC deletes the auth user so every owned row cascades away, and the client signs out to `/sign-in` - with no Edge Function involved.

## First test (write it red first)
In a Vitest database test, after `delete_account()` no auth user and no owned rows remain for that user, and user B is untouched.

## Acceptance criteria
- [ ] `src/app/settings/DeleteAccount.tsx` requires two explicit steps before anything is deleted: a destructive `ConfirmDialog` followed by typing the confirmation word `DELETE` (a second deliberate confirmation, never a single click)
- [ ] Sequence: (1) double confirmation in the UI -> (2) the client removes the user's own objects from the private Storage bucket through the Supabase Storage API (`.remove(paths)`) under Storage RLS -> (3) the client calls the SQL RPC `delete_account()` -> (4) the client calls `supabase.auth.signOut()` and navigates to `/sign-in`
- [ ] Migration `supabase/migrations/*_delete_account.sql` defines `delete_account()` as `SECURITY DEFINER` with a hardened `SET search_path = ''` and fully qualified object names, and raises a clear error when `auth.uid()` is null
- [ ] The function deletes from `auth.users` `WHERE id = auth.uid()` only, so the existing `on delete cascade` foreign keys remove the user's rows in `recipes`, `recipe_drafts`, `ingredients`, `categories` and `profiles`, plus M6 `cook_log` and `personal_notes` (both `owner_id` references `auth.users on delete cascade`), plus Auth-owned passkey credentials in the Supabase auth schema. Tags are arrays inside `recipes.content` (`tags`), not a separate tags table, so no tag-table cascade is needed
- [ ] Invariant stated in the migration comment and in this ticket: every per-user table, including the M6 `cook_log` and `personal_notes` tables, MUST declare `owner_id ... references auth.users(id) on delete cascade`, so those later tables need no change to this function
- [ ] Deleting from `auth.users` in SQL does not remove Storage objects, which is why the Storage API step runs first; rare leftovers are covered by the documented orphan sweep in `docs/runbook.md`
- [ ] Signing in again with the same email completes a normal fresh sign-up and starts a brand-new empty account with no leftover rows from the deleted one
- [ ] Account deletion never requires an Edge Function, since M4 has no Edge Function deployment; a Vitest database test proves `delete_account()` cannot delete another user's account or rows, and a component test covers the two-step confirmation

## Likely files
- src/app/settings/DeleteAccount.tsx
- src/app/settings/DeleteAccount.test.tsx
- supabase/migrations/*_delete_account.sql
- tests/db/delete_account.test.ts

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
