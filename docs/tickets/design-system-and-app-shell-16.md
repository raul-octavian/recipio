# Form primitives: Select, Checkbox and Switch

Spec: ../specs/design-system-and-app-shell.md
Depends on: design-system-and-app-shell-03

## Outcome
Select, Checkbox and Switch complete the owned, token-themed form primitives. Select supports the controlled value and options interface needed by AmountUnitInput, whose custom free-text unit field remains in its wrapper in design-system-and-app-shell-10.

## First test (write it red first)
In a Vitest component test, Select opens and changes its value, and Checkbox and Switch toggle their checked state from the keyboard.

## Acceptance criteria
- [ ] Select, Checkbox and Switch are added through the shadcn/ui setup from design-system-and-app-shell-03 and styled with design tokens
- [ ] Each primitive is labelled, keyboard-operable and exposes its selected, checked and disabled states to assistive technology
- [ ] Each has a Storybook story in light and dark and a registry entry in docs/design/components.md in this PR
- [ ] Select works with AmountUnitInput as its unit Select; custom free-text unit entry is handled by the AmountUnitInput wrapper in design-system-and-app-shell-10, not by this primitive

## Likely files
- src/components/ui/Select.tsx
- src/components/ui/Checkbox.tsx
- src/components/ui/Switch.tsx
- src/components/ui/form-controls.stories.tsx
- src/components/ui/form-controls.test.tsx
- docs/design/components.md

## Estimate
About 180 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
