# Import review mode on the recipe page

Spec: ../specs/imports-and-origin.md
Depends on: imports-and-origin-04, imports-and-origin-02, drafts-and-saving-06

## Outcome
Provide one shared import review mode for pasted-text, link and photo drafts as part of `/recipes/:id?review=1`, not a separate route or an import-directory screen. It keeps normal working-copy editing beside the saved original and derives honest review flags without adding database columns.

## First test (write it red first)
In a Vitest component test, an imported text draft at `/recipes/:id?review=1` renders the original pasted text and the editable draft side by side, highlights an unlinked ingredient as `Unlinked ingredient` and shows `Review flags (1)`; switching to a phone viewport exposes Draft and Original tabs instead.

## Acceptance criteria
- [ ] Mount `src/app/recipe/ImportReview.tsx` inside the existing recipe page component tree. When `searchParams.get('review') === '1'` and an imported draft with origin is present, render review around the working copy. Toggling review off or Save uses `setSearchParams` with replace semantics to remove only `review`, without route navigation or remounting the recipe page state.
- [ ] For a manual origin, or when no eligible imported draft/origin exists, remove `?review=1` cleanly with replace semantics and show the normal recipe page; never crash or show an empty original pane.
- [ ] From 1024 px (min-width: 1024px), matching the desktop breakpoint in `docs/design/app-map.md`, render two panes side by side: Original on the left and the normal editable Draft working copy on the right. Editing a section, ingredient or step uses the existing inline controls and EditSheet flow rather than a second review editor.
- [ ] On phone and tablet portrait, show an accessible segmented `Draft | Original` control. Both panels remain mounted, with the inactive panel hidden, so switching preserves draft component state and scroll position instead of discarding edits.
- [ ] The Original pane reads the canonical variants from `imports-and-origin-02`: `text` shows `origin.text` in a readable pre-wrap block; `url` shows `origin.extractedText` and a small `Open live site` external link using `target="_blank"` and `rel="noopener noreferrer"` with no iframe; `image` loads the 1 to 5 ordered private `origin.storagePaths` through authenticated Storage download/signed URLs and provides simple Previous/Next page controls. Manual origin never enters this mode.
- [ ] Add pure `deriveImportReviewFlags(draftBody)` in `src/domain/import/reviewFlags.ts`. It deterministically flags missing title, blank step text, ingredient rows without catalog `ingredientId` as `Unlinked ingredient` and rows without numeric `amount` as `No amount`. It returns stable block identifiers and labels suitable for UI focus.
- [ ] Flagged blocks receive a subtle accent badge/outline. A `Review flags (N)` summary uses the same derived list and jumps/focuses the first flagged block. No review flags are stored in the recipe body, saved content or a new database column.
- [ ] Reload of a draft from `recipe_drafts` recomputes `deriveImportReviewFlags` from the body and produces the same missing/unlinked highlights. A component/integration test proves this after a simulated server reload rather than relying on local-only review state.
- [ ] `ImportReview` accepts an optional `reviewTools?: React.ReactNode` prop and renders it in the review top bar. It does not import components from `ingredient-catalog-08`; that later ticket plugs its ingredient-creation bar into this composition seam without creating a dependency cycle.
- [ ] Save recipe uses the existing DraftBanner/Save flow from `drafts-and-saving-06`, promotes the draft, clears `?review=1` with replace on the same URL and keeps the same mounted recipe component. Discard draft on a brand-new imported draft navigates to `/` as required by `drafts-and-saving-06`; discarding an edit draft with a saved recipe returns to that saved version in place.
- [ ] Vitest component coverage also proves image-origin Previous/Next paging and that a link-origin `Open live site` anchor has `target="_blank"` and safe `rel` while no iframe is rendered.

## Likely files
- src/app/recipe/ImportReview.tsx
- src/app/recipe/ImportReview.test.tsx
- src/app/recipe/RecipePage.tsx (review query-mode integration)
- src/domain/import/reviewFlags.ts
- src/domain/import/reviewFlags.test.ts

## Estimate
About 280 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
