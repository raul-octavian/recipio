# Rate-later prompt card on Home and snooze persistence

Spec: ../specs/cook-log-and-reminders.md
Depends on: cook-log-and-reminders-09, organising-and-search-05

## Outcome
Home renders at most one due "How did it turn out?" prompt card across the owner's recipes, sharing the same rating, personal-note and cross-surface database snooze behaviour as the recipe-page prompt.

## First test (write it red first)
With the `cookLog` feature flag on and three due unrated cooks, Home renders exactly one rate-later prompt card; snoozing it with "Not yet" hides both the Home card and the recipe-page prompt against shared server state, and with the flag off the card is absent.

## Acceptance criteria
- [ ] `HomeRatePrompt` (`src/app/home/HomeRatePrompt.tsx`) renders near the top of Home `/` (`organising-and-search-05`, per cook-log spec "Home and the recipe top show How did it turn out?") ONLY when the `cookLog` feature flag in `src/app/config/features.ts` is `true` (Vitest component tests run both flag off -> absent from DOM and flag on -> rendered via the exported test override helper from `design-system-and-app-shell-07`)
- [ ] Queries the owner's own unrated `cook_log` rows (`score is null`) together with the owner's own recipe titles under RLS (never fetching another user's cook entries or recipes) and passes them to `selectDueRatePrompt` from `src/domain/cooklog/reminders.ts` (`cook-log-and-reminders-06`) with an injectable `now` clock prop
- [ ] Renders AT MOST ONE due prompt card on Home at a time (Vitest test with 3 due entries asserts only 1 card renders; when no entries are due or all are snoozed, renders nothing with no empty placeholder box)
- [ ] Shows the recipe title (tapping it navigates to `/recipes/<id>` so she can view the recipe before rating), 1 to 5 star buttons, optional note input with "Save note", and "Not yet" snooze — all calling the shared `useRatePromptActions` hook from `cook-log-and-reminders-09` with zero duplicate star-writing or snooze logic (which writes `rate_snoozed_until` via the `snooze_cook_rating` RPC, never localStorage)
- [ ] Tapping a star calls `rate_cook_log` and invalidates relevant cook-log/recipe query caches so recipe averages reflect the new score; saving an optional note calls `add_personal_note` with `cook_id` (test asserts `personal_notes` receives `cook_id` and `cook_log` has no note field)
- [ ] Cross-surface snooze persistence verified in Vitest component test: mounting both `HomeRatePrompt` and recipe-page `RatePrompt` against shared server state confirms snoozing on Home also hides the prompt on the recipe page and vice versa, and advancing the injected clock past 24 hours makes the entry eligible again per `isDueRatePrompt`

## Likely files
- src/app/home/HomeRatePrompt.tsx
- src/app/home/HomeRatePrompt.test.tsx

## Estimate
About 160 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
