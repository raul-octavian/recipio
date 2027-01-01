# Recipe building blocks: ingredient, note and group components

Spec: ../specs/design-system-and-app-shell.md
Depends on: design-system-and-app-shell-05, design-system-and-app-shell-06, design-system-and-app-shell-10, recipe-model-02

## Outcome
IngredientRow, IngredientGroup and NoteCallout render ingredients and singular body notes in view, inline working-copy editing and print modes. TimingChip and OvenBadge are split into design-system-and-app-shell-17.

## First test (write it red first)
In a Vitest component test, an important note renders with the highlight style and a normal note does not.

## Acceptance criteria
- [ ] IngredientRow props use ingredient: { id: IngredientInstanceId, name, note?: { text: string, important?: boolean }, doAhead?: boolean, doesNotScale?: boolean }, display: { amount: string, unit: string, approximate?: boolean, original?: string } and mode: 'view' | 'edit' | 'print'; display strings come from formatAmount
- [ ] Ingredient.id is the branded IngredientInstanceId from src/domain/ids.ts, never an array index or catalog ID
- [ ] The mode prop controls compact row rendering only and does not require or introduce a global page edit mode
- [ ] note.text renders inline after the ingredient name and is highlighted when note.important is true; doAhead has an accessible Clock icon indicator
- [ ] IngredientGroup renders named ingredient rows in the same three modes, with an empty state and quick-add slot; NoteCallout renders { text, important, doAhead? } and highlights important notes
- [ ] Each of the three components has light/dark Storybook stories and a registry entry in this PR
- [ ] Built from the IngredientRow, IngredientGroup and NoteCallout cards in docs/design/prompts/11-components-recipe.md

## Likely files
- src/components/recipe/IngredientRow.tsx
- src/components/recipe/IngredientGroup.tsx
- src/components/recipe/NoteCallout.tsx
- src/components/recipe/recipe-building-blocks.stories.tsx
- docs/design/components.md

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
