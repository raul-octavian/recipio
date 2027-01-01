# QR scan logs a cook with daily dedupe and undo

Spec: ../specs/cook-log-and-reminders.md
Depends on: cook-log-and-reminders-02, cook-log-and-reminders-03, printing-02, design-system-and-app-shell-05

## Outcome
Opening a printed recipe QR deep link (`/recipes/:id?from=print`) logs at most one cook per recipe per UTC day for the signed-in owner with Toast Undo, never logs for non-owners or signed-out visitors, and printouts include the recipe QR when `cookLog` is enabled.

## First test (write it red first)
A signed-in owner opening `/recipes/:id?from=print` logs one cook once per UTC day with Toast Undo on the first scan and an informational "Already logged today" toast without Undo on a second scan, while a non-owner session triggers zero cook-log RPC calls.

## Acceptance criteria
- [ ] Migration `supabase/migrations/*_log_qr_cook.sql` defines `log_qr_cook(p_recipe_id uuid, p_entry_id uuid)` as `SECURITY DEFINER` with hardened `SET search_path = ''` and fully qualified object names: verifies `exists (select 1 from public.recipes where id = p_recipe_id and owner_id = auth.uid())` so ONLY the signed-in owner can QR-log their recipe
- [ ] Inside `log_qr_cook`, acquires a per-recipe transaction advisory lock `pg_advisory_xact_lock(hashtextextended(p_recipe_id::text, 0))` so concurrent scans in two tabs cannot race past the daily check, then atomically checks for an existing `cook_log` row for this owner and recipe with `source = 'qr'` on the current UTC date (`(created_at at time zone 'UTC')::date = (now() at time zone 'UTC')::date`): if found, inserts nothing and returns `{ inserted: false, entry_id: existing.id }`; otherwise inserts `id = p_entry_id` (client UUID idempotency key), `owner_id = auth.uid()`, `source = 'qr'` and returns `{ inserted: true, entry_id: p_entry_id }` (tested in Vitest database test)
- [ ] Landing handler `src/app/cooklog/usePrintQrLanding.ts` is wired into the existing `/recipes/:id` recipe page with NO new route, and runs ONLY when the `cookLog` feature flag in `src/app/config/features.ts` is `true` (Vitest tests run both flag off -> no auto-log and flag on -> QR flow active via the exported test override helper from `design-system-and-app-shell-07`)
- [ ] Access safeguards: an unauthenticated visitor opening `?from=print` is redirected to `/sign-in` by the existing auth guard (`accounts-and-data-01`) preserving the full return URL including `?from=print`; a signed-in non-owner receives normal private/not-available handling under RLS and NEVER invokes `log_qr_cook` or `add_cook_log` (mocked non-owner test asserts RPC call count === 0)
- [ ] Owner scan UI (online): on `{ inserted: true }` shows the existing Toast with Undo (`design-system-and-app-shell-05`, no extra confirmation banner anywhere) where Undo deletes ONLY that specific newly inserted `entry_id` via owner RLS DELETE and refreshes cook count and average score; on `{ inserted: false }` (second scan same UTC day) shows an informational "Already logged today" toast with NO Undo button so Undo can never delete an earlier cook from a prior scan; after handling on mount, removes `from=print` via router replace (`replace: true`, keeping path and other params unchanged, no page remount) so refreshing does not re-trigger
- [ ] Offline owner scan: when offline, shows a calm "Connect to log this cook" message and does NOT create a local phantom cook entry (manual "I cooked this" remains available offline via `cook-log-and-reminders-03`)
- [ ] Printout QR integration check: overriding `cookLog` to `true` via the test override helper makes the `printing-02` print layout render the recipe QR encoding `/recipes/<id>?from=print` (verified in a component/URL test against `printing-02`); with `cookLog` false no recipe QR renders

## Likely files
- supabase/migrations/*_log_qr_cook.sql
- tests/db/log_qr_cook.test.ts
- src/app/cooklog/usePrintQrLanding.ts
- src/app/cooklog/usePrintQrLanding.test.tsx

## Estimate
About 240 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
