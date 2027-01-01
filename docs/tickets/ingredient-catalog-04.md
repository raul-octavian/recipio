# IngredientPicker with inline create and QuickAdd auto-link wiring

Spec: ../specs/ingredient-catalog.md
Depends on: design-system-and-app-shell-04, ingredient-catalog-03

## Outcome
She can pick an ingredient or create it in one tap while typing, and parsed quick-add ingredient names are auto-linked to the catalog when there is an exact match.

## First test (write it red first)
Typing a name with no match offers 'Create "<name>"' and creating it adds the ingredient to the local index.

## Acceptance criteria
- [ ] IngredientPicker filters instantly from the cached local index with zero network requests after the initial load
- [ ] One-tap inline 'Create "<name>"' is prefilled with the typed name and the default unit (unit passed in from the ingredient row)
- [ ] Unique-constraint race is handled: on Postgres error 23505 (duplicate) the existing ingredient is re-selected and linked instead of failing
- [ ] 'Did you mean ...' prompt is shown when creating a lookalike name
- [ ] App-layer QuickAdd resolution helper in src/app/ingredients/ (used by recipe rows): given parser output { amount?, unit?, name } from design-system-and-app-shell-09, it auto-links the catalog ingredientId on an EXACT normalised name or alias match in the local index
- [ ] An ambiguous or missing match leaves ingredientId undefined and the row offers an inline 'Link or create' affordance wired to IngredientPicker
- [ ] Offline: creating and linking are disabled (editing is disabled offline per app-map) while the cached picker list remains readable
- [ ] Built from the IngredientPicker card in docs/design/prompts/11-components-recipe.md; the component/domain split stays clean (component and app code only in this ticket)

## Likely files
- src/components/recipe/IngredientPicker.tsx
- src/components/recipe/IngredientPicker.test.tsx
- src/app/ingredients/quickAddLink.ts
- src/app/ingredients/quickAddLink.test.ts

## Estimate
About 260 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
