# Core recipe schema with draft and saved strictness

Spec: ../specs/recipe-model.md
Depends on: foundation-01

## Outcome
A pure domain schema in src/domain/recipe/schema.ts validates a recipe body at two strictness levels: DraftRecipe, which relaxes completeness but never item structure, and SavedRecipe, which requires the essentials before a recipe can be saved.

## First test (write it red first)
In a Vitest node test, SavedRecipe rejects a recipe with no title and the error message says what is missing ('Needs: title, 1 ingredient, 1 step' style).

## Acceptance criteria
- [ ] DraftRecipe relaxes completeness only: title, ingredientGroups, sections and steps may be absent or empty
- [ ] DraftRecipe does NOT relax item structure: any ingredient group, ingredient row, section or step that IS present in a draft still has its required instance id and valid field types
- [ ] Instance and item ids in parsed TypeScript values are branded types obtained through z.infer with the brandedUuid helper from src/domain/ids.ts (ADR 0002); JSON input and output stay plain strings
- [ ] SavedRecipe requires a non-empty trimmed title, at least 1 ingredient across all ingredientGroups, and at least 1 step
- [ ] SavedRecipe errors say clearly what is missing, following the 'Needs: title, 1 ingredient, 1 step' mapping so the UI can show the same words
- [ ] Unlinked ingredient rows (no catalog ingredientId, name present) ARE valid for SavedRecipe as well as for DraftRecipe
- [ ] Pure domain: zod only, no Supabase, React or browser imports; tests run in the Vitest node environment

## Likely files
- src/domain/recipe/schema.ts
- src/domain/recipe/schema.test.ts
- src/domain/ids.ts (branded types and the brandedUuid helper, ADR 0002, if not yet created by recipe-model-02)

## Estimate
About 200 lines of runtime code plus tests. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
