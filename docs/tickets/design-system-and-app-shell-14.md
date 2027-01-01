# ActionMenu: row menu, context menu and header actions

Spec: ../specs/design-system-and-app-shell.md
Depends on: design-system-and-app-shell-04, design-system-and-app-shell-05, design-system-and-app-shell-13

## Outcome
One registry-driven ActionMenu serves row overflow, right-click or long-press context menus and header actions, including the phone bottom-sheet presentation.

## First test (write it red first)
In a Vitest component test, right-clicking an ingredient row shows the same actions as its overflow menu.

## Acceptance criteria
- [ ] The overflow menu button is the primary route; right-click and long-press are accelerators that open the same menu
- [ ] Items and their availability come from the action registry for the current context and are never hard-coded; running an item calls its app handler
- [ ] The recipe header overflow includes Print and Add note, plus Open source only when the recipe has a link origin; it has no global Edit action
- [ ] The Home overflow includes New recipe (/add), Organise (/organise) and My ingredients (/organise/ingredients), so those routes are reachable on phone
- [ ] The phone header Actions button opens a bottom-sheet list using EditSheet; disabled actions show why they are unavailable
- [ ] ActionMenu has light/dark Storybook stories and a registry entry in this PR and follows the ActionMenu card in docs/design/prompts/10-components-shared.md

## Likely files
- src/components/ActionMenu.tsx
- src/components/ActionMenu.test.tsx
- src/components/ActionMenu.stories.tsx
- docs/design/components.md

## Estimate
About 250 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
