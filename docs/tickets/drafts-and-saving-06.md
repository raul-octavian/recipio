# Draft banner, Save recipe and Discard on the same screen

Spec: ../specs/drafts-and-saving.md
Depends on: drafts-and-saving-05

## Outcome
`/recipes/:id` is one screen: it shows the working copy (the draft if one exists, else the saved recipe) with a Draft banner, a primary "Save recipe" button and a secondary "Discard draft" button, and every action updates the same mounted route in place, with no navigation and no remount.

## First test (write it red first)
In a Vitest component test, pressing "Save recipe" on a valid draft keeps the same URL, the recipe screen component stays mounted (same component instance) and the banner clears in place.

## Acceptance criteria
- [ ] Pure copy-on-write with no separate edit mode: the working copy is the draft if one exists, otherwise the saved recipe, and the first persisted change to a saved recipe creates the draft; there is no "Edit" button and no edit page mode
- [ ] A pure missing-fields helper in `src/domain/draft/` computes what is still required, and `DraftBanner` shows the body status or "Needs: title, 1 ingredient, 1 step" while required fields are absent
- [ ] The primary button is "Save recipe": it is enabled only when the draft is valid, and it calls `save_draft` for a new recipe or `save_draft_edit` for an existing one, passing the expected version; a rejected save states what is missing
- [ ] On success the in-memory saved state is updated and the banner clears to the saved state IN PLACE: same `/recipes/:id` URL, never a navigation, never a remount of the route component; if the screen was opened from import review with `?review=1`, that parameter is dropped with replace semantics and still no remount
- [ ] After the database commit, the returned unused image list is cleaned up through the Storage API in a non-blocking way: a failed cleanup is logged for the later orphan sweep and never blocks or fails the save
- [ ] The secondary "Discard draft" button opens a `ConfirmDialog`; on confirm it calls `discard_draft` and then the Storage cleanup for draft-exclusive images. If a saved recipe exists behind the draft, the working copy reverts to that saved version in place; if it was a brand-new recipe with no saved version behind it, the app navigates to `/` because no saved recipe exists at that ID
- [ ] There is no manual draft-save button anywhere on this screen
- [ ] When both a saved recipe and a draft exist, a Saved | Draft toggle swaps the displayed data in place by setting `?v=saved` through the router search params (replace, no remount); the saved version is shown read-only and editing controls are hidden while it is displayed
- [ ] Pure validation and unused-image cleanup-list helpers live in `src/domain/`; the banner, buttons and toggle live in `src/app/recipe/`; component tests cover the enable rule, the in-place save, both discard branches and the toggle

## Likely files
- src/domain/draft/missingFields.ts
- src/domain/draft/missingFields.test.ts
- src/app/recipe/DraftBanner.tsx
- src/app/recipe/DraftBanner.test.tsx
- src/app/recipe/SavedDraftToggle.tsx
- src/app/recipe/SavedDraftToggle.test.tsx

## Estimate
About 280 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
