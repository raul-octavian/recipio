# Reorder ingredients, groups, sections and steps

Spec: ../specs/recipe-editor-and-view.md
Depends on: recipe-editor-and-view-04, recipe-editor-and-view-05, design-system-and-app-shell-12, design-system-and-app-shell-14, drafts-and-saving-10

## Outcome
She can drag, keyboard-move or menu-reorder ingredients within a group, ingredient groups, method sections and steps within their parent section. Array order is the stored order and every committed reorder flows through the existing draft autosave.

## First test (write it red first)
Moving step 3 above step 1 reorders the working-copy array, keeps every existing step ID unchanged and triggers one dirty working-copy update.

## Acceptance criteria
- [ ] Ingredients reorder only within their current ingredient group. Moving a row to another group is an EditSheet action owned by recipe-editor-and-view-10, not cross-group dragging here.
- [ ] Ingredient groups, method sections and steps within their parent section support SortableList pointer, touch and keyboard reordering from design-system-and-app-shell-12, including cancel and accessible announcement behaviour.
- [ ] Each affected item also exposes registry-backed Move up and Move down actions in its ActionMenu/context menu; first and last unavailable directions are disabled with a reason and no menu contains a global Edit action.
- [ ] Array order in the working-copy body is the persisted order. Committed reorders move existing objects and preserve every ingredient instance `id`, section `id` and step `id` exactly; tests assert identical IDs before and after.
- [ ] React keys continue to use stable IDs. Pure reorder helpers do not mutate their input arrays and return copy-on-write results; group objects are moved intact without adding a persisted group ID.
- [ ] Image placement positions are not draggable or reordered by this ticket; section and step images keep their existing placement and IDs.
- [ ] A committed reorder updates the working copy once and marks it dirty so the existing drafts-and-saving-10 autosave path persists it after the configured delay. No direct saved-recipe write or separate save control is introduced.
- [ ] When online=false or viewing the saved version, reorder controls are unavailable and show the appropriate read-only or `Editing needs a connection` state. Component tests use mocks and add no offline-milestone dependency.

## Likely files
- src/domain/recipe/reorder.ts
- src/domain/recipe/reorder.test.ts
- src/app/recipe/editor/ReorderControls.tsx
- src/app/recipe/editor/ReorderControls.test.tsx

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
