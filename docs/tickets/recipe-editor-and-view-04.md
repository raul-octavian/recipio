# Editor: ingredient groups and rows

Spec: ../specs/recipe-editor-and-view.md
Depends on: recipe-editor-and-view-01, ingredient-catalog-04, design-system-and-app-shell-09, design-system-and-app-shell-10

## Outcome
She can add, edit and remove basic ingredient groups and rows, with a pure QuickAdd line and automatic exact-match linking. Full picker/dialog, row ActionMenu and rich ingredient EditSheet integration is owned by recipe-editor-and-view-10; reordering is owned by recipe-editor-and-view-09.

## First test (write it red first)
Quick-adding `200 g flour` in Dry creates one row `{amount: 200, unit: 'g', name: 'flour'}` with a new client IngredientInstanceId, sets its required name snapshot and links the unique catalog match without changing that name.

## Acceptance criteria
- [ ] A blank working copy starts with empty Dry and Wet groups. + Add group asks for a name in EditSheet; existing groups can be renamed while retaining `{name, ingredients}` and without inventing a persisted group ID.
- [ ] Deleting a non-empty group requires explicit confirmation and Cancel leaves the group and all its rows unchanged; deleting an empty group removes only that group.
- [ ] Rows show formatted numeric amount/unit through formatAmount, with a blank amount when omitted, their required name and accessible doAhead/doesNotScale state. Basic inline editing can change amount, unit and name, toggle both flags, and remove a row.
- [ ] QuickAddLine uses the pure parser from design-system-and-app-shell-09 and the app-layer exact normalised name/alias resolution from ingredient-catalog-04. Fractions are numeric immediately; every created row gets `newIngredientInstanceId()` and always stores `row.name`.
- [ ] An exact unique match sets catalog `ingredientId` while preserving the typed name snapshot. Missing or ambiguous matches leave `ingredientId` unset but preserve the parsed numeric amount/unit and required name; the row remains editable and valid for Save without a linking gate.
- [ ] Unlinked name-only or amount/name rows never block basic editing or the Save validation path, and QuickAdd does not implicitly create a catalog record. Inline Link or create, the full IngredientPicker modal, row ActionMenu and rich ingredient EditSheet wiring belong to recipe-editor-and-view-10.
- [ ] All additions, edits and removals are copy-on-write updates to the supplied working copy, never direct writes to a saved recipe. With online=false, editing controls are disabled with `Editing needs a connection`, asserted using a component mock.
- [ ] This slice does not implement reordering or cross-group moves: ingredient/group ordering belongs to recipe-editor-and-view-09. Existing IngredientGroup and QuickAddLine components are reused rather than duplicating their design-system implementations.

## Likely files
- src/app/recipe/editor/IngredientsForm.tsx
- src/app/recipe/editor/IngredientsForm.test.tsx
- src/app/recipe/editor/ingredientRows.ts
- src/app/recipe/editor/ingredientRows.test.ts

## Estimate
About 250 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
