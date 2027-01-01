# Portions control in the recipe view

Spec: ../specs/units-scaling.md
Depends on: units-scaling-02, recipe-editor-and-view-01

## Outcome
She can set the number of portions in the recipe view and see the ingredient amounts update.

## First test (write it red first)
Typing 2 in the PortionsControl doubles the displayed flour amount.

## Acceptance criteria
- [ ] Accepts any positive number of portions
- [ ] Numeric amounts are multiplied for display through the scaling engine (units-scaling-02), formatAmount and the display conversion helper (convertForDisplay); the stored recipe is NEVER mutated
- [ ] Works offline: pure domain math on the cached working or saved recipe
- [ ] A note is shown when the portions value is not 1 ('Quantities scaled; numbers in step text are not scaled')
- [ ] PortionsControl and RecipeToolbar built from their cards in docs/design/prompts/11-components-recipe.md

## Likely files
- src/app/recipe/view/PortionsControl.tsx
- src/app/recipe/view/PortionsControl.test.tsx

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
