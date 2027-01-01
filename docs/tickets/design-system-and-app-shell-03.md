# shadcn/ui setup and primitives: Button, Input, Textarea, Label

Spec: ../specs/design-system-and-app-shell.md
Depends on: design-system-and-app-shell-02, design-system-and-app-shell-06

## Outcome
shadcn/ui is initialised for Vite and four form primitives are owned in the repo and themed with design tokens. Select, Checkbox and Switch are split into design-system-and-app-shell-16.

## First test (write it red first)
A Vitest component test fails until Button renders its variants and disabled state and is reachable by keyboard.

## Acceptance criteria
- [ ] shadcn/ui initialised for Vite with components.json, the cn utility and Tailwind v4 token wiring; the chosen engine and versions are pinned
- [ ] Button, Input, Textarea and Label added in src/components/ui and themed with tokens
- [ ] Each of the four primitives has a Storybook story in light and dark and a registry entry in docs/design/components.md in this PR

## Likely files
- components.json
- src/lib/utils.ts
- src/components/ui/ (Button, Input, Textarea, Label and their stories)
- docs/design/components.md

## Estimate
About 250 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
