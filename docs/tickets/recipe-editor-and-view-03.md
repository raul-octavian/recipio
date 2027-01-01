# Editor: header, timings and oven

Spec: ../specs/recipe-editor-and-view.md
Depends on: recipe-editor-and-view-01, design-system-and-app-shell-04, drafts-and-saving-06

## Outcome
The recipe screen supports inline title editing and + Servings, + Time and + Oven EditSheet forms. Every change updates the local working copy through the copy-on-write draft contract; Category and Tags chip wiring is deferred to M4 organising-and-search tickets.

## First test (write it red first)
Typing a title and adding a timing `{label: 'Prep', minutes: 20}` updates the working copy without mutating the supplied saved recipe.

## Acceptance criteria
- [ ] Title is edited inline on /recipes/:id and updates only the working copy. The title input can be autofocused when requested by the blank scaffold; initial Add-screen ID creation and navigation remain outside this ticket.
- [ ] The optional chips wired in this slice are + Servings, + Time and + Oven. Category and Tags chip slots are reserved for M4; this ticket neither depends on nor creates their M4 data tables.
- [ ] + Servings opens an EditSheet for the optional numeric servings-per-portion value; clearing it removes the optional value rather than storing an empty string.
- [ ] + Time opens an EditSheet to add, edit and remove timing entries `{label, minutes}`. Minutes remain numeric and any displayed total is derived by recipe-model-03, never stored as another timing or total field.
- [ ] + Oven edits `{temperature, unit: 'C'|'F', preheatFirst}`; preheatFirst is a boolean and the oven block can be removed entirely.
- [ ] EditSheet fields hold local form state. Save applies validated values to the local working copy, creates the draft on the first persisted change to a saved recipe through the supplied draft update path, and leaves autosave timing to the draft layer. Cancel and Escape discard form changes.
- [ ] No edit writes directly to the saved recipe and no Save recipe action is invoked by the form. With online=false, editing is disabled with `Editing needs a connection`, asserted in a component test without an offline-milestone dependency.
- [ ] The core header forms follow the P4 field/layout rules in docs/design/prompts/20-pages.md where they cover these supported fields. Short description, language, CategoryTree and TagInput are not added in this slice.

## Likely files
- src/app/recipe/editor/HeaderForm.tsx
- src/app/recipe/editor/HeaderForm.test.tsx
- src/app/recipe/editor/HeaderDetailsSheet.tsx

## Estimate
About 250 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
