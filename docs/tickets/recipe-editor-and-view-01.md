# View: header and ingredients by group

Spec: ../specs/recipe-editor-and-view.md
Depends on: recipe-model-02, recipe-model-03, units-scaling-01, design-system-and-app-shell-11, design-system-and-app-shell-17

## Outcome
A saved recipe or working copy has a clean reading view: its header and ingredient groups are rendered from supplied content, with display-only formatting and conversions. Inline editing controls are composed separately by the working-copy container in recipe-editor-and-view-03, recipe-editor-and-view-04 and recipe-editor-and-view-08; this ticket does not introduce a page-wide edit toggle.

## First test (write it red first)
Rendering a recipe with a main image, title, servings, two timings and Dry/Wet groups shows the header and each ingredient with its formatted numeric amount and stored name.

## Acceptance criteria
- [ ] The header renders the main image selected through the existing images role/placement model, title, optional servings, each timing, derived total time, an oven summary when present, and a small source-link control in the corner only when a source URL exists.
- [ ] Ingredient groups render in body order using the fixture shape `{ name, ingredients }`; the header and ingredient presentation follows the RecipeHeader, IngredientRow and IngredientGroup cards in docs/design/prompts/11-components-recipe.md and is usable at 360 px width.
- [ ] Each row displays `row.name` for both linked and unlinked ingredients, formats numeric `amount` and `unit` with `formatAmount`, and never renders `undefined` or a fraction.
- [ ] Display props can supply Metric/Imperial/Original conversions, an approximate marker and an original amount label. These are presentation values: the supplied body numeric amounts and units are never mutated. PortionsControl and UnitSwitch behaviour remains in the units-scaling tickets.
- [ ] Inline ingredient `note.text` and its important highlight, plus the row do-ahead and doesNotScale indicators, remain visible in view mode; composition of body notes across all four entity levels is covered by recipe-editor-and-view-02.
- [ ] The `mode='view'` presentation is a clean reading layout. Editable controls are supplied by the separate working-copy container, and the same supplied-content renderer works for saved or working data without creating a second route or a global Edit action.
- [ ] Missing optional image, servings, timings, oven and source values are absent rather than rendered as empty placeholders. The header/group portion matches the non-M6 view states of page card P3 in docs/design/prompts/20-pages.md.
- [ ] TimingChip and OvenBadge come from design-system-and-app-shell-17 rather than duplicate implementations, and numeric stored values are checked for deep equality before and after rendering with converted display props.

## Likely files
- src/app/recipe/view/Header.tsx
- src/app/recipe/view/Ingredients.tsx
- src/app/recipe/view/view.test.tsx

## Estimate
About 250 lines. Mock up two or three layouts first. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
