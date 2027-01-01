# My ingredients screen

Spec: ../specs/ingredient-catalog.md
Depends on: ingredient-catalog-07, design-system-and-app-shell-04, design-system-and-app-shell-07

## Outcome
She can manage her own ingredient list on a dedicated screen: rename, add aliases, set a default unit, set density, and archive or unarchive.

## First test (write it red first)
Renaming an ingredient updates the catalog entry while existing recipes keep their stored name snapshots.

## Acceptance criteria
- [ ] Route '/organise/ingredients' (design-system-and-app-shell-07) renders the My ingredients screen; it is reachable from the Home overflow menu 'My ingredients', the desktop sidebar link and the Organise page link
- [ ] Lists non-archived ingredients by default with a 'Show archived' filter, and archive / unarchive actions (used ingredients are archived, never hard-deleted)
- [ ] Archiving a used ingredient keeps existing recipe note and name snapshots and keeps save integrity intact (ingredient-catalog-05 checks existence and ownership, not archived_at); covered by a test
- [ ] Inline edit of name (handles the normalised unique conflict and shows a 'did you mean' prompt), aliases and default unit
- [ ] Density editing REUSES the DensityInput component from ingredient-catalog-07; no second density form is built
- [ ] Component tests with Vitest + jsdom + React Testing Library, including list filtering and the archived toggle

## Likely files
- src/app/ingredients/MyIngredients.tsx
- src/app/ingredients/MyIngredients.test.tsx

## Estimate
About 250 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
