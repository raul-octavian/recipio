# Storybook and the component registry check

Spec: ../specs/design-system-and-app-shell.md
Depends on: design-system-and-app-shell-02

## Outcome
Storybook runs with the design tokens and light and dark themes. A small Node script enforces a Storybook story for every registered component and a registry entry for every story.

## First test (write it red first)
The registry script fails for a registered component that has no Storybook story and for a story that has no registry entry.

## Acceptance criteria
- [ ] Storybook configured with the tokens from design-system-and-app-shell-02 and with light and dark themes
- [ ] A minimal example story has its own registry entry and proves Storybook boots and both themes work; no primitive components are built in this ticket
- [ ] Story convention: one story per visible state
- [ ] The Node registry-check script fails when a registered component has no story or a story has no entry in docs/design/components.md, and CI runs the check
- [ ] The registry-check script is handwritten runtime code and stays within the per-PR runtime-code cap
- [ ] Registry status column updates from planned to done by hand in the component PR

## Likely files
- .storybook/
- src/stories/Example.stories.tsx
- scripts/check-registry.mjs
- scripts/check-registry.test.ts
- docs/design/components.md

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
