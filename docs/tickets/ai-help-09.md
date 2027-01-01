# Accept AI change list into the working draft

Spec: ../specs/ai-help.md
Depends on: ai-help-05, drafts-and-saving-06

## Outcome
Accepting a reviewed AI change list applies it to the recipe page WORKING draft in place - never straight into the saved recipe - and marks the change in the review state.

## First test (write it red first)
In a Vitest component test using the REAL pure apply function and a mocked draft-save callback, pressing Accept applies the reviewed changes into the working copy in place, the saved `recipes` row and the promotion RPC receive no call, and pressing Accept twice quickly applies the list only once.

## Acceptance criteria
- [ ] Accept runs the pure domain apply function from `ai-help-03` (`applyChanges(body, changeList, scope)` with the scope recorded on the proposal) against the CURRENT working copy, and only the changes shown in the review list are applied - the applied set is exactly what was reviewed
- [ ] A base revision token is captured when the AI request started (the draft compare-and-swap version, or the saved recipe version when no draft exists) and compared at Accept: if the working copy changed while the review was open, blind apply is blocked and the dialog shows the calm warning "The recipe changed since this suggestion was prepared" with options to regenerate a suggestion or dismiss - never a silent clobber and never a misapplied line reference (a component test asserts nothing was applied)
- [ ] On a successful apply the new working copy passes a `DraftRecipe` schema parse, updates the local working state IN PLACE on the same `/recipes/:id` route (no navigation, no component remount), and triggers the existing draft persistence and autosave path, so the first change to a saved recipe creates the `recipe_drafts` row by copy-on-write and the banner switches to the Draft status
- [ ] The saved `recipes` row is NEVER updated and the promotion functions `save_draft` / `save_draft_edit` are NEVER called by Accept - asserted with mocked spies: only the draft write path was called and the `recipes` update count is 0
- [ ] Cancelling or choosing Discard in the review list before Accept leaves the working copy and the draft byte-identical (deep-equal test) and calls no write
- [ ] After a successful Accept the review dialog closes and a calm confirmation Toast is shown; the existing "Discard draft" option in the draft banner stays the way to revert the whole draft to the saved version (no separate Undo in this ticket)
- [ ] The Accept button is disabled and de-duplicated while an apply is in flight, so a double tap can never apply the change list twice (component test: double click applies once)
- [ ] The accepted list is marked in the review state so the UI can show that this draft contains accepted AI changes; the marker is cleared by "Save recipe" and by "Discard draft"
- [ ] Accepting is disabled while offline with the reason "Editing needs a connection", and is hidden while the saved version is displayed through the Saved | Draft toggle (`?v=saved`), because accepting a change edits the working copy
- [ ] Component tests in `src/app/ai/` use the real pure domain `applyChanges` and a mocked draft-save callback, so no network call and no Edge Function deployment are needed

## Likely files
- src/app/ai/applyAcceptedChanges.ts
- src/app/ai/useAcceptAIChanges.ts
- src/app/ai/AcceptAIChanges.test.tsx
- src/app/ai/useAcceptAIChanges.test.tsx
- src/app/recipe/ (small wiring change: pass the working copy, the base revision token and the existing draft-save callback into the accept hook)

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
