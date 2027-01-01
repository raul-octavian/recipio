# TypeScript app shell with Vitest and ESLint

Spec: ../specs/foundation.md
Depends on: 

## Outcome
A clean clone installs, lints, typechecks and runs Vitest green, with a strict TypeScript Vite + React app shell, Vitest (jsdom + React Testing Library) and ESLint configured from day one.

## First test (write it red first)
A trivial domain function passes in Vitest (node environment, red then green), and one React component renders in jsdom with React Testing Library.

## Acceptance criteria
- [ ] Vite + React + TypeScript (strict) app shell with ESLint configured from day one
- [ ] Vitest configured with jsdom and React Testing Library for UI tests (and node environment for pure domain code)
- [ ] One module reads environment variables so Vitest can mock it (never reading import.meta.env directly in app/domain code)
- [ ] Scripts: lint, typecheck, test; README lists them

## Likely files
- package.json
- vitest.config.ts
- vite.config.ts
- eslint.config.js
- tsconfig.json
- src/main.tsx
- src/env.ts
- src/app/App.test.tsx

## Estimate
About 150 lines of config and sample code. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
