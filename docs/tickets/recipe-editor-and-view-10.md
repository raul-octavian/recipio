# Ingredient picker integration, row actions and ingredient EditSheet

Spec: ../specs/recipe-editor-and-view.md
Depends on: recipe-editor-and-view-04, recipe-editor-and-view-06, ingredient-catalog-04, design-system-and-app-shell-10, design-system-and-app-shell-14

## Outcome
The ingredient rows from recipe-editor-and-view-04 gain full catalog linking and creation, registry-driven row actions and a detailed ingredient EditSheet. Reorder actions remain supplied by recipe-editor-and-view-09, while section-sheet and open-state coordination remains in recipe-editor-and-view-07.

## First test (write it red first)
Clicking Link or create on an unlinked flour row opens IngredientPicker; picking the existing flour ingredient sets catalog `ingredientId`, refreshes `row.name` to the picked catalog name and keeps amount and unit unchanged.

## Acceptance criteria
- [ ] Unlinked or ambiguous rows show inline Link or create. The affordance opens the local IngredientPicker from ingredient-catalog-04; picking an existing non-archived ingredient sets `ingredientId` and refreshes the required `name` snapshot from that chosen ingredient.
- [ ] Creating through the picker uses its inline-create and duplicate-race handling, then links the new CatalogIngredientId and refreshes `row.name`; no create or link action occurs while offline. An already linked row keeps its stored name snapshot across unrelated catalog renames and can be deliberately re-picked.
- [ ] Ingredient details can also open the same IngredientPicker. Changing the text in the row Name field edits only that stored snapshot and does not silently change or clear the existing catalog link; an explicit pick or create changes both `ingredientId` and `name`.
- [ ] The row ActionMenu and context menu are built from the shared action registry, never a hard-coded menu array. Registered actions reuse recipe-editor-and-view-04 handlers and include Edit details, Add/Edit note, Change group and Remove; there is no global Edit action.
- [ ] Move up/Move down registrations and execution are supplied through the same registry by recipe-editor-and-view-09. This ticket provides the menu seam and callbacks but does not duplicate reorder helpers or introduce a reverse dependency on that reorder ticket.
- [ ] Ingredient EditSheet contains numeric optional amount and canonical/custom unit through AmountUnitInput, required name, ingredient-group selection, optional singular note fields and row flags `doAhead`/`doesNotScale`. Changing group transfers the existing row, including its instance ID, to that group rather than cloning it.
- [ ] Inside the editor, AmountUnitInput's documented local unit rules apply: same-dimension numeric conversion, density-based approximate conversion when supplied, otherwise clearing amount and focusing the amount input with `Enter the amount for the new unit`. Fractions enter as numbers and the final saved amount/unit are stored values, not stale display labels.
- [ ] Ingredient note uses the reusable NoteEditorFields from recipe-editor-and-view-06 to edit `{text, important, doAhead}`. The UI clearly distinguishes `Ingredient: Do ahead` from `Note: Do ahead`, explaining that both feed Before-you-start and are deduplicated per item.
- [ ] Save applies validated sheet values locally to the working copy through copy-on-write and normal draft autosave; Cancel discards form changes. It never writes directly to the saved recipe. The sheet-content contract can be hosted by useRecipeEditSheet from recipe-editor-and-view-07; online=false disables editing with `Editing needs a connection` in a mocked component test.

## Likely files
- src/app/recipe/editor/IngredientRowActions.tsx
- src/app/recipe/editor/IngredientRowActions.test.tsx
- src/app/recipe/editor/IngredientSheet.tsx
- src/app/recipe/editor/IngredientSheet.test.tsx

## Estimate
About 260 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
