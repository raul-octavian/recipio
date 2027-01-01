# Schema: notes, images, timings, oven, origin, language, references

Spec: ../specs/recipe-model.md
Depends on: recipe-model-01

## Outcome
The recipe body schema in src/domain/recipe/schema.ts covers the full body model: notes on all four entity levels, ingredient rows, section uses cross-check, images, timings, oven, origin, language, category reference and schemaVersion. Keep the runtime code compact: declarative Zod schemas are exempt from the line count and tests are excluded too. Exhaustive edge cases are covered in the adjacent follow-up ticket recipe-model-05.

## First test (write it red first)
A section whose uses array references an unknown ingredient instance id (or a catalog ingredientId not matching any instance id) is rejected.

## Acceptance criteria
- [ ] Body carries schemaVersion as an integer (body-shape version only)
- [ ] categoryId is an optional branded CategoryId in TypeScript and a plain string UUID in JSON
- [ ] Note = { text: string, important (default false), doAhead (default false) }; ONE optional singular note field on the recipe root, on each section, on each step AND on each ingredient row (no notes array)
- [ ] Ingredient row = { id: IngredientInstanceId, ingredientId?: CatalogIngredientId, name: string (ALWAYS required display snapshot, linked or not), amount?: number (finite and non-negative when present), unit?: string (free text), note?: Note, doAhead (default false), doesNotScale (default false) }
- [ ] Sections have id (SectionId), title, text and optional uses: IngredientInstanceId[] (plain strings in JSON, validated to reference ONLY instance id values present on ingredient rows in this recipe body, from ANY group; never catalog ingredientId UUIDs and never {id,name} objects)
- [ ] Steps have id (StepId) and text, plus the optional image and note fields consistent with the existing images placement model (images list items: { id: ImageId, path: private Storage object key string, role main|step|plating|original, print boolean, placement on header, section or step })
- [ ] Timings list { label, minutes }, optional oven block { temperature, unit 'C' | 'F', preheatFirst }, origin (type manual|text|image|url, reference to the saved original, source URL), language, tags and optional servings are part of the body schema
- [ ] Branded ids parse through the brandedUuid helper in src/domain/ids.ts per ADR 0002; the __brand key is a phantom type only and never appears in serialized JSON
- [ ] Runtime code stays in src/domain/recipe/schema.ts (compact, declarative Zod); pure domain with no Supabase imports

## Likely files
- src/domain/recipe/schema.ts
- src/domain/recipe/schema.test.ts
- src/domain/ids.ts

## Estimate
About 220 lines of runtime code plus tests (declarative Zod schemas exempt from the line count). Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
