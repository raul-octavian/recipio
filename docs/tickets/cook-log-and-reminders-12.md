# New notes since the last cook: card and list indicator

Spec: ../specs/cook-log-and-reminders.md
Depends on: cook-log-and-reminders-11, organising-and-search-05

## Outcome
Unseen personal notes appear in a "Since you last cooked" card on the recipe page with a "Got it" action, and Home recipe rows show a subtle accessible indicator while unseen notes exist.

## First test (write it red first)
With the `cookLog` feature flag on, an unseen personal note added after a cook shows the "Since you last cooked" card and sets the Home list indicator in a single query; clicking "Got it" calls `mark_personal_notes_seen` so the card disappears on remount and the indicator clears; with the flag off neither renders.

## Acceptance criteria
- [ ] Unified deterministic visibility rule shared across both the card and the Home list indicator: a personal note is unseen iff `seen_at === null` (notes inserted via `add_personal_note` default to `seen_at = null` in `cook-log-and-reminders-10`, so notes written since the previous cook appear unseen until acknowledged); one pure selector `selectUnseenNotes(notes)` in `src/domain/cooklog/notes.ts` (zero DOM/Supabase imports) filters `seen_at === null` sorted newest first with stable `id` tie-break and is reused for BOTH card and indicator so counts never drift
- [ ] `NewNotesCard` (`src/app/recipe/NewNotesCard.tsx`) renders on the recipe page ONLY when the `cookLog` feature flag in `src/app/config/features.ts` is `true` (Vitest component tests run both flag off -> absent from DOM and indicator query skipped, and flag on -> rendered via the exported test override helper from `design-system-and-app-shell-07`)
- [ ] Card "Since you last cooked" lists the current unseen personal notes for this recipe and a "Got it" button: explicit test confirms a note created after the last cook with `seen_at = null` shows the card; clicking "Got it" calls `mark_personal_notes_seen(ids)` (`cook-log-and-reminders-10`) setting `seen_at = now()` so the card disappears immediately and stays hidden on remount/refetch for those IDs; a note whose `seen_at` is already non-null never shows the card even if newer than the last cook
- [ ] Anti-duplication on the recipe page: `NewNotesCard` is hidden while the collapsible `MyNotes` section (`cook-log-and-reminders-11`) is expanded so she never sees the same note twice on screen at once
- [ ] Home list indicator (`src/app/home/unseenNotesIndicator.tsx` wired into `RecipeListItem` via `organising-and-search-05`): fetches all `recipe_id` values from the owner's `personal_notes WHERE seen_at IS NULL` in ONE single RLS query into an in-memory `Set` (no N+1 per-recipe queries — Vitest test asserts exactly one query call regardless of list length) and shows a small unobtrusive dot/icon with accessible label "New private note" on matching rows, clearing once notes are marked seen
- [ ] Print safety: `NewNotesCard` lives outside the print layout component tree (Vitest test renders the print layout and verifies personal note text is absent)

## Likely files
- src/domain/cooklog/notes.ts
- src/domain/cooklog/notes.test.ts
- src/app/recipe/NewNotesCard.tsx
- src/app/recipe/NewNotesCard.test.tsx
- src/app/home/unseenNotesIndicator.tsx
- src/app/home/unseenNotesIndicator.test.tsx

## Estimate
About 210 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
