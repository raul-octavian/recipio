# Page layout components

Spec: ../specs/design-system-and-app-shell.md
Depends on: design-system-and-app-shell-07

## Outcome
PageHeader, a content container and the P3 working-copy two-column recipe layout exist, with sticky ingredients on the left and method and notes on the right.

## First test (write it red first)
In a Vitest component test, TwoColumn renders one column on a phone and two columns on a desktop viewport (mocked viewport).

## Acceptance criteria
- [ ] PageHeader with back, title and menu slot
- [ ] TwoColumn stacks on phones and provides the sticky ingredients-left, method-right layout for the P3 working copy on desktop and tablet landscape
- [ ] Safe-area spacing for installed PWAs
- [ ] PageHeader and TwoColumn built from their cards in docs/design/prompts/10-components-shared.md, each with light/dark Storybook stories and a registry entry in this PR

## Likely files
- src/components/PageHeader.tsx
- src/components/TwoColumn.tsx
- src/components/layout.stories.tsx
- docs/design/components.md

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
