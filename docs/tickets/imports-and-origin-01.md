# Import module contract and shared contract tests

Spec: ../specs/imports-and-origin.md
Depends on: recipe-model-02

## Outcome
Define the pure import-module boundary used by manual, pasted-text, link and photo inputs, and provide one reusable Vitest contract suite so every module returns the same valid DraftRecipe-shaped body. Edge Function modules implement the same Zod output contract without moving network or database concerns into the domain.

## First test (write it red first)
In a Vitest node test, `runImportModuleContractTests` rejects a module whose output fails `DraftRecipe` validation, reuses an ingredient instance id, has the wrong origin type or emits a NaN amount; a valid fixture with missing optional fields passes.

## Acceptance criteria
- [ ] `src/domain/import/contract.ts` exports `InputModule<TInput>` with a readonly `originType: 'manual' | 'text' | 'image' | 'url'` and `map(input, ctx)` returning a DraftRecipe-shaped body synchronously or as a Promise. `ctx` supplies deterministic ID factories and other pure mapping inputs, not a database or network client.
- [ ] The contract names the output as the `DraftRecipe` body defined by `recipe-model-02`. Manual, text, URL and image adapters use this boundary; Edge Function modules may be asynchronous, but their mapped result must validate with the same exported Zod output contract.
- [ ] A shared test helper `runImportModuleContractTests` accepts a module and representative input/output cases, so every module's output suite runs the same assertions rather than copying them.
- [ ] The shared suite parses the full body with `DraftRecipe` Zod validation, checks `schemaVersion` and origin parsing, asserts that every present ingredient row has a client item instance `id`, and asserts that those instance IDs are unique across all ingredient groups. Section and step IDs that are present are validated by the same body schema.
- [ ] The suite asserts that `origin.type` equals the module's `originType`. An ingredient `amount` is a finite non-negative number or `undefined`; NaN and infinities fail, and an absent amount remains absent rather than becoming zero.
- [ ] Fixtures with missing source data prove that optional title, ingredient, amount, timing and step text are not invented. Review highlighting is derived later by the review feature and is not persisted by this contract.
- [ ] This is a pure TypeScript domain boundary: Zod and pure recipe/ID modules only. It imports no React or framework code, Supabase client, `fetch`, DOM API or browser-storage API; allowing a Promise result does not permit I/O inside the mapper.

## Likely files
- src/domain/import/contract.ts
- src/domain/import/contract.test.ts

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
