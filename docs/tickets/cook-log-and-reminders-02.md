# I cooked this button with undo and post-cook actions

Spec: ../specs/cook-log-and-reminders.md
Depends on: cook-log-and-reminders-03, cook-log-and-reminders-10, design-system-and-app-shell-05

## Outcome
A persistent "I cooked this" button at the bottom of the recipe page logs a cook online or offline, shows Toast with Undo plus "Add a note" and "Rate later" (never immediate stars), and shows cook count and average score once scores exist.

## First test (write it red first)
With the `cookLog` feature flag on, tapping "I cooked this" logs one cook, shows Toast with Undo plus "Add a note" and "Rate later" (no immediate 1 to 5 star buttons), and displays cook count with no average when unscored; with the flag off the button is absent.

## Acceptance criteria
- [ ] `CookedButton` (`src/app/cooklog/CookedButton.tsx`) sits persistently at the bottom of the recipe page (matching P3 placement in `docs/design/prompts/20-pages.md`) and renders ONLY when the `cookLog` feature flag in `src/app/config/features.ts` is `true` (Vitest component tests run both flag off -> absent from DOM and flag on -> rendered using the exported test override helper from `design-system-and-app-shell-07`)
- [ ] Shared pure score helper `averageScore(scores: (number | null)[]): number | null` lives in `src/domain/cooklog/score.ts` (zero DOM/Supabase imports) and returns `null` when zero non-null scores exist, otherwise averaging non-null scores only so `cook-log-and-reminders-13` reuses the exact same formula
- [ ] Tapping "I cooked this" generates a client UUID and logs ONE cook via `add_cook_log` RPC when online, or enqueues via the offline queue (`src/offline/cookQueue.ts` from `cook-log-and-reminders-03`) when offline; the button remains ENABLED offline as the explicit exception in `docs/specs/offline.md` (unlike disabled recipe-editing controls)
- [ ] After logging a cook, shows the existing Toast with Undo component (`design-system-and-app-shell-05`): online Undo calls the owner RLS DELETE policy for exactly that inserted `cook_log` id and refreshes the count, while offline Undo removes that queued item locally by client id without calling the server
- [ ] Post-cook actions show "Add a note" (opens a small note input / `EditSheet` saving through `add_personal_note` from `cook-log-and-reminders-10` linked via `cook_id` — never writing a note column on `cook_log` — and exposing an optional `initialCookId` / trigger hook for `MyNotes` composition in `cook-log-and-reminders-11`) and "Rate later" (dismisses the prompt without showing 1 to 5 stars immediately because taste cannot be judged yet; rating happens later via the rate prompt in `cook-log-and-reminders-09` or cook history in `cook-log-and-reminders-13`)
- [ ] Displays the recipe's cook count and average score from the owner's `cook_log` rows for this recipe: cook count includes every remaining (non-deleted, non-undone) entry, while average score is displayed ONLY once at least one non-null score exists per spec, refreshing immediately after logging or Undo

## Likely files
- src/domain/cooklog/score.ts
- src/domain/cooklog/score.test.ts
- src/app/cooklog/CookedButton.tsx
- src/app/cooklog/CookedButton.test.tsx

## Estimate
About 220 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
