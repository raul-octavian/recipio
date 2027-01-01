# SortableList (dnd-kit) with keyboard and menu fallback

Spec: ../specs/design-system-and-app-shell.md
Depends on: design-system-and-app-shell-04, design-system-and-app-shell-06

## Outcome
One shared component reorders the parent's array by drag, keyboard or a move menu without changing item IDs.

## First test (write it red first)
In a Vitest component test, dragging item 3 above item 1 calls onReorder with the IDs in the new order.

## Acceptance criteria
- [ ] Built on @dnd-kit core and sortable, versions pinned (check which package line is current at install)
- [ ] Pointer, touch and keyboard sensors; drag handle 44 px
- [ ] Space or Enter picks up, arrow keys move, Space drops and Escape cancels, with polite live announcements
- [ ] Move up and Move down actions are the fallback, disabled at the first and last items
- [ ] onReorder returns the new order as an array of stable IDs; order is array order and items are keyed by stable IDs (ingredient rows use IngredientInstanceId), never by array index; data mutation stays with the parent
- [ ] SortableList has light/dark Storybook stories and a registry entry in this PR and follows its card in docs/design/prompts/10-components-shared.md

## Likely files
- src/components/SortableList.tsx
- src/components/SortableList.test.tsx
- src/components/SortableList.stories.tsx
- docs/design/components.md

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
