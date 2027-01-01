# Rate-later prompt on the recipe page

Spec: ../specs/cook-log-and-reminders.md
Depends on: cook-log-and-reminders-06, cook-log-and-reminders-02, cook-log-and-reminders-10

## Outcome
A few hours after cooking, the top of the recipe page shows one "How did it turn out?" prompt with 1 to 5 stars, an optional personal note, and a database-persisted "Not yet" snooze.

## First test (write it red first)
With the `cookLog` feature flag on, a cook logged 4 hours ago without a score shows "How did it turn out?" at the top of the recipe page while one logged 1 hour ago does not; tapping 4 stars calls `rate_cook_log`, saving an optional note writes `personal_notes` with `cook_id`, and "Not yet" persists `rate_snoozed_until` 24 hours out; with the flag off the prompt is absent.

## Acceptance criteria
- [ ] Migration `supabase/migrations/*_snooze_cook_rating.sql` defines `snooze_cook_rating(p_id uuid, p_until timestamptz)` as `SECURITY DEFINER` with hardened `SET search_path = ''`, verifies `auth.uid() = owner_id` and `p_until > now()`, and updates ONLY `rate_snoozed_until` (using the column already created in `cook-log-and-reminders-01`, no column migration needed); tested in Vitest database test
- [ ] `RatePrompt` (`src/app/cooklog/RatePrompt.tsx`) renders at the TOP of the recipe page (per cook-log spec and P3 in `docs/design/prompts/20-pages.md`) ONLY when the `cookLog` feature flag in `src/app/config/features.ts` is `true` (Vitest component tests run both flag off -> absent from DOM and flag on -> rendered via the exported test override helper from `design-system-and-app-shell-07`)
- [ ] Reuses `selectDueRatePrompt` / `isDueRatePrompt` from `src/domain/cooklog/reminders.ts` (`cook-log-and-reminders-06`, no duplicate domain implementation) over this recipe's own `cook_log` rows (`score is null`, `created_at <= now - delay`, `rate_snoozed_until is null or <= now`, default 3-hour delay, injectable `now` clock prop), and never appears within the delay after cooking
- [ ] Displays "How did it turn out?" with 1 to 5 star buttons, an optional note input ("Add a note (optional)" + "Save note" button enabled when non-blank), and "Not yet" snooze button: tapping a star calls `rate_cook_log` (`cook-log-and-reminders-01`) and refreshes the recipe's displayed average score and cook count (surfacing any remaining older due cook or closing cleanly); "Save note" calls `add_personal_note` (`cook-log-and-reminders-10`) with `cook_id = entry.id` into `personal_notes` (never writing a note column on `cook_log`, `seen_at` defaults to `null`); "Not yet" calls `snooze_cook_rating` setting `rate_snoozed_until` 24 hours ahead
- [ ] Extracts shared reusable hook `src/app/cooklog/useRatePromptActions.ts` for scoring, optional note saving and snoozing so `cook-log-and-reminders-14` reuses the exact same wiring on Home without duplicating code; notes that scores and notes also remain editable later from cook history (`cook-log-and-reminders-13`)

## Likely files
- supabase/migrations/*_snooze_cook_rating.sql
- tests/db/snooze_cook_rating.test.ts
- src/app/cooklog/RatePrompt.tsx
- src/app/cooklog/RatePrompt.test.tsx
- src/app/cooklog/useRatePromptActions.ts

## Estimate
About 220 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
