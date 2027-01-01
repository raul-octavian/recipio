# Pop-up editing of one section or ingredient

Spec: ../specs/recipe-editor-and-view.md
Depends on: recipe-editor-and-view-05, recipe-editor-and-view-06, design-system-and-app-shell-04

## Outcome
A section can be edited in one EditSheet, and a shared edit-sheet host coordinates section, note and ingredient forms without duplicating their fields. Section title, text, note and Uses ingredients are owned here; ingredient fields are supplied by recipe-editor-and-view-10.

## First test (write it red first)
Opening Edit section for a filled section shows its current title, intro text, note and Uses selections; changing its title and pressing Save updates only that section in the working copy.

## Acceptance criteria
- [ ] `SectionEditSheet` edits the current section's title, optional intro text and singular section note using NoteEditorFields. Steps remain in the inline step editor and are not duplicated into this sheet.
- [ ] The sheet includes a Uses ingredients checklist of existing recipe ingredient rows, labelled by `row.name` and ingredient-group name. Selection is allowed across groups.
- [ ] Saving the checklist stores `section.uses` as the selected `IngredientInstanceId` values, represented as plain strings in JSON, never catalog `ingredientId` values and never `{id,name}` objects. Deselecting removes only that instance reference.
- [ ] Before applying Save, every selected instance ID must exist on an ingredient row in the same working copy. Unknown IDs produce a clear validation error and leave the working copy unchanged.
- [ ] Opening the sheet always starts from the selected entity's current working-copy values. Save changes only that section's edited fields/uses, preserves other sections, steps, groups, saved input and all IDs, and uses the existing local copy-on-write update path.
- [ ] Cancel, Escape and backdrop dismissal discard sheet-local edits without touching the working copy; focus returns to the invoking control through EditSheet focus management.
- [ ] `useRecipeEditSheet` maintains one active EditSheet request at a time and accepts controlled note content from recipe-editor-and-view-06 and ingredient content supplied by recipe-editor-and-view-10, so there is no second sheet host or duplicate ingredient form here.
- [ ] The sheet works on an existing draft and on a saved recipe's first edit, where the supplied draft layer creates the draft without direct mutation of the saved recipe. When online=false, controls are disabled with `Editing needs a connection`; when viewing saved, editing controls are hidden. Both states use component mocks rather than an offline-ticket dependency.

## Likely files
- src/app/recipe/editor/SectionEditSheet.tsx
- src/app/recipe/editor/useRecipeEditSheet.ts
- src/app/recipe/editor/SectionEditSheet.test.tsx
- src/app/recipe/editor/useRecipeEditSheet.test.ts

## Estimate
About 220 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
