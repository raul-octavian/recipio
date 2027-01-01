# Design tokens and Tailwind theme, light and dark

Spec: ../specs/design-system-and-app-shell.md
Depends on: foundation-01

## Outcome
Tokens exist as one source for colour, type, space and shape, with light and dark values.

## First test (write it red first)
A Vitest contrast test fails when any text and background token pair is below 4.5 to 1 contrast.

## Acceptance criteria
- [x] Semantic colour tokens as in docs/design/tokens.md
- [ ] Every text and background pair has contrast of at least 4.5 to 1 in both themes
- [ ] Bundled fonts so the app works offline
- [ ] Breakpoints 768 and 1024
- [ ] Token values come from docs/design/tokens.json

## Likely files
- src/styles/tokens.ts
- src/styles/theme.css
- src/styles/tokens.test.ts

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
