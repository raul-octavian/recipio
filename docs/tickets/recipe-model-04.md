# Typed recipe body: Zod type over the generated Json

Spec: ../specs/recipe-model.md
Depends on: recipe-model-02, recipe-model-03

## Outcome
The recipe body is typed end to end: the domain exports the inferred TypeScript body type and parse helpers, and a typed DB mapper layer in src/db/ applies that type over the generated Json. This ticket stays pure domain in M1: no Supabase client import and no dependency on M2 migrations.

## First test (write it red first)
parseRecipeBody on a body with a missing required field fails validation with a clear error, and safeParseRecipeBody returns the failure without throwing.

## Acceptance criteria
- [ ] The domain exports the inferred TypeScript body type (RecipeBody, via z.infer of the body schema) from src/domain/recipe/, still free of any Supabase import
- [ ] Typed boundary helpers parseRecipeBody (throws with a clear error) and safeParseRecipeBody (returns a result) are exported from the domain
- [ ] A small generic type-override utility is exported so typed DB mappers in src/db/ can type a jsonb value as RecipeBody; Supabase's loose Json type is handled ONLY inside the src/db mapper, never imported into src/domain
- [ ] Branded ids are parsed through brandedUuid (src/domain/ids.ts, ADR 0002) and serialized back as plain strings; no __brand key ever appears in stored JSON
- [ ] The compare-and-swap version integer is a table column on recipes and recipe_drafts and is NOT part of this body type; schemaVersion inside the body IS part of it
- [ ] An optional database schema check on the body column is noted for later, not built

## Likely files
- src/domain/recipe/schema.ts
- src/db/recipeBody.ts
- src/db/recipeBody.test.ts

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
