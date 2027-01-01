# Create unknown ingredients at import review

Spec: ../specs/ingredient-catalog.md
Depends on: ingredient-catalog-04, imports-and-origin-12

## Outcome
Import review offers to create all unknown ingredient names at once and links them into the imported draft.

## First test (write it red first)
An import draft with 4 unknown names offers 'Create 4 new ingredients' and one action creates and links all four.

## Acceptance criteria
- [ ] A 'Create N new ingredients' review bar plugs INTO the import review mode from imports-and-origin-12 (review integration component under src/app/recipe/ or src/app/ingredients/)
- [ ] Unknown names are matched against the local catalog with the matching function from ingredient-catalog-02; names are deduplicated against existing name_normalized values and aliases before any create (owner-scoped inserts)
- [ ] Created ingredientIds are auto-linked into the draft working copy's ingredient rows during review
- [ ] The user can instead link an existing catalog item through IngredientPicker (ingredient-catalog-04)
- [ ] Unmatched rows left unlinked still save per spec (unlinked rows are allowed at Save)
- [ ] Nothing modifies the saved recipe until the user presses Save recipe

## Likely files
- src/app/ingredients/CreateNewIngredientsBar.tsx
- src/app/ingredients/CreateNewIngredientsBar.test.tsx
- src/app/recipe/ImportReviewIngredients.tsx

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
