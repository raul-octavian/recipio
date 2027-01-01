# Search recipes by ingredient ID

Spec: ../specs/ingredient-catalog.md
Depends on: ingredient-catalog-04, drafts-and-saving-01

## Outcome
Searching by a catalog ingredient finds saved recipes through the full nested body path, with ID precision rather than text matching.

## First test (write it red first)
A recipe whose target ingredient sits in the SECOND ingredient group is found by its catalog ingredientId, while a decoy recipe with the same display text but a different or unlinked ingredient is not (a naive root-level containment query fails this test).

## Acceptance criteria
- [ ] Database migration adds a GIN index USING gin (content jsonb_ops) on recipes (saved recipes ONLY, never recipe_drafts)
- [ ] The query uses the real body path: recipes.content @> '{"ingredientGroups":[{"ingredients":[{"ingredientId":"<catalog-uuid>"}]}]}'
- [ ] Typed query / RPC helper in src/app/ingredients/ or src/app/search/ converts the branded CatalogIngredientId to a plain uuid string at the query boundary (mapper, ADR 0002)
- [ ] The picker resolves a name to catalog ingredientId value(s) through the local index from ingredient-catalog-03; searching an ingredient returns exactly the recipes containing its catalog ingredientId, across all groups
- [ ] Vitest database test (local Supabase) uses at least two groups and several recipes so multi-group nesting and ID precision are proven
- [ ] Documented in the ticket body and helper: unlinked rows have no ingredientId and are found through text search on their name instead (organising-and-search-06)

## Likely files
- supabase/migrations/*_ingredient_search.sql
- tests/db/ingredient_search.test.ts
- src/app/ingredients/searchByIngredientId.ts
- src/app/ingredients/searchByIngredientId.test.ts

## Estimate
About 160 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
