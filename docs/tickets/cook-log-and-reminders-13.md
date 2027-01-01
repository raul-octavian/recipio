# Cook history with editable score and linked review notes

Spec: ../specs/cook-log-and-reminders.md
Depends on: cook-log-and-reminders-02, cook-log-and-reminders-10, cook-log-and-reminders-11

## Outcome
The recipe page renders a collapsible cook history of past entries where she can set, edit or clear a 1 to 5 score and view or add linked `personal_notes` review notes, keeping averages and counts accurate.

## First test (write it red first)
Editing the score of an old cook entry via `rate_cook_log` updates the displayed average, clearing the only score to null removes the average while keeping cook count unchanged, and adding a linked note stores it in `personal_notes` with `cook_id`.

## Acceptance criteria
- [ ] `CookHistory` (`src/app/cooklog/CookHistory.tsx`) renders as a collapsible section "Cook history (N)" below `MyNotes` on the recipe page ONLY when the `cookLog` feature flag in `src/app/config/features.ts` is `true` (Vitest component tests run both flag off -> absent from DOM and flag on -> rendered via the exported test override helper from `design-system-and-app-shell-07`)
- [ ] Queries the owner's `cook_log` rows for this `recipe_id` selecting ONLY explicit columns (`id`, `created_at`, `source`, `score`) ordered `created_at desc` (mocked client test asserts the select string excludes any note column) and fetches this recipe's `personal_notes` once via `usePersonalNotes` from `cook-log-and-reminders-11` (no N+1 queries)
- [ ] Lists each cook entry newest first with formatted date/time, optional quiet "QR" badge when `source = 'qr'`, score stars or muted "Not rated", and any `personal_notes` whose `cook_id` matches that entry's `id`
- [ ] Score editing: tapping "Rate" / star selector on a row (or in `EditSheet` from `design-system-and-app-shell-04`) offers 1 to 5 stars plus "Clear score" (passing `null`) and calls `rate_cook_log` RPC (`cook-log-and-reminders-01`) — never issuing a direct table UPDATE on `cook_log`; recalculates and displays the updated average score immediately by importing `averageScore` from `src/domain/cooklog/score.ts` (`cook-log-and-reminders-02`) so the formula is identical across the app (tested: scores `[5, null]` yield average `5` and cook count `2`)
- [ ] Linked review notes: under each cook row displays linked `personal_notes` (`cook_id = entry.id`), offers "+ Add note" calling `add_personal_note` with `cook_id = entry.id` (same RPC from `cook-log-and-reminders-10`, no second note SQL path) and inline editing of linked note text via owner RLS UPDATE from `cook-log-and-reminders-10`; nothing is written into the recipe body or print layout

## Likely files
- src/app/cooklog/CookHistory.tsx
- src/app/cooklog/CookHistory.test.tsx

## Estimate
About 210 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
