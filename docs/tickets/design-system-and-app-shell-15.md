# CommandPalette

Spec: ../specs/design-system-and-app-shell.md
Depends on: design-system-and-app-shell-13, design-system-and-app-shell-14

## Outcome
Ctrl or Cmd+K opens a searchable command palette driven by the action registry, with navigation to Add, Organise and My ingredients available in their appropriate contexts.

## First test (write it red first)
In a Vitest component test, typing 'print' on a recipe screen lists the Print action; on the home screen it does not.

## Acceptance criteria
- [ ] shadcn Command component, styled with tokens and operable entirely by keyboard
- [ ] Ctrl or Cmd+K opens the palette on desktop and a header button opens it on tablet; '/' focuses recipe search through the app map shell and does not open the palette
- [ ] Searches the English labels of available registry actions and shows shortcuts; there is no hard-coded command list
- [ ] The New recipe command navigates to /add; Organise (/organise) and My ingredients (/organise/ingredients) navigation actions are available through the registry
- [ ] The palette has light/dark Storybook stories and a registry entry in this PR

## Likely files
- src/components/CommandPalette.tsx
- src/components/CommandPalette.test.tsx
- src/components/CommandPalette.stories.tsx
- docs/design/components.md

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
