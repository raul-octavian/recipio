# Manual module as the first implementation

Spec: ../specs/imports-and-origin.md
Depends on: imports-and-origin-01, drafts-and-saving-06

## Outcome
Implement the `InputModule` contract for typed manual recipe input, so the existing manual Save path carries a clean manual origin without requiring an original file or exposing a source action that has nothing to show.

## First test (write it red first)
The manual input module passes `runImportModuleContractTests` and returns a clean DraftRecipe body with `origin: { type: 'manual' }` and valid, unique item instance IDs.

## Acceptance criteria
- [ ] `src/domain/import/manual.ts` exports a pure manual `InputModule` with `originType: 'manual'` and a typed-input builder that returns a clean DraftRecipe-shaped body using the default `schemaVersion` and `origin: { type: 'manual' }`.
- [ ] Valid supplied ingredient instance, section and step IDs are preserved. Missing IDs are assigned through injected factories from `src/domain/ids.ts`, so tests are deterministic and the runtime never invents a second ID scheme.
- [ ] Entered names, amounts, units, section text and step text are copied into the body without adding pasted text, a source URL or Storage paths. Missing optional fields stay absent, and the result passes the shared contract suite.
- [ ] The existing manual working-copy and Save integration from `drafts-and-saving-06` passes the manual body through with `origin: { type: 'manual' }` at the Save boundary. It neither uploads an original nor makes a source-viewer call.
- [ ] Manual recipes remain fully saveable. The recipe menu's Source action is hidden when the origin is manual or has no saved original/source URL; `imports-and-origin-04` owns that route and menu-visibility assertion, and this ticket supplies the origin shape it reads.

## Likely files
- src/domain/import/manual.ts
- src/domain/import/manual.test.ts
- src/app/recipe/RecipePage.tsx (manual origin handoff)
- src/app/recipe/manualOrigin.test.tsx

## Estimate
About 120 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
