# test: exhaustive recipe body schema, notes and uses edge cases

Spec: ../specs/recipe-model.md
Depends on: recipe-model-02

## Outcome
Adds exhaustive Vitest edge-case tests on top of the smoke tests shipped in recipe-model-01 and recipe-model-02. This is a test-only PR: about 0 lines of runtime code; it may reveal small schema fixes, which are made in src/domain/recipe/schema.ts within the cap.

## First test (write it red first)
A Vitest node test asserts that Note defaults apply on all four entity levels (recipe root, section, step, ingredient): parsing { text: 'x' } yields { text: 'x', important: false, doAhead: false } everywhere.

## Acceptance criteria
- [ ] Note defaults (important false, doAhead false, explicit true values kept) are tested on recipe root, section, step and ingredient
- [ ] Ingredient amount boundaries: undefined amount accepted, 0 accepted, fractional/decimal numbers accepted, NaN, Infinity and negative numbers rejected
- [ ] name is required on an ingredient row even when ingredientId is present (missing name fails)
- [ ] Unlinked rows (no ingredientId, name present) are accepted at the SavedRecipe level
- [ ] Section uses: unknown instance ids rejected, catalog ingredientId values that match no instance id rejected, {id,name} objects rejected, and valid instance ids from a different ingredient group in the same recipe accepted
- [ ] Branded parse helpers for section, step and ingredient instance ids round-trip (parse -> JSON.stringify -> parse) with no __brand key anywhere in the serialized JSON output
- [ ] DraftRecipe still requires an instance id on every present ingredient, section and step item while allowing title, groups, sections and steps to be absent
- [ ] All tests are Vitest node-environment tests; no runtime code added

## Likely files
- src/domain/recipe/schema.edge.test.ts

## Estimate
About 0 runtime lines (test-only PR, roughly 200-300 test lines). Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
