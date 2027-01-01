# Derived values: total time, before-you-start, search text

Spec: ../specs/recipe-model.md
Depends on: recipe-model-02

## Outcome
Pure domain functions in src/domain/recipe/derive.ts give the total time, the before-you-start list and the search text for a recipe.

## First test (write it red first)
Timings of 25, 60 and 25 minutes give a total of 110.

## Acceptance criteria
- [ ] Total time is the sum of all timings; an empty (or absent) timings list gives undefined / no total, never 0 by accident
- [ ] Before-you-start contains the preheat item when oven.preheatFirst is true, every ingredient row with doAhead true (labelled with its note text when present), and every entity whose note.doAhead is true (recipe root, section, step, ingredient)
- [ ] Before-you-start is DEDUPLICATED per entity/item (a row with both doAhead true and note.doAhead true appears once) and keeps a stable recipe order (root, then sections and steps, then ingredients)
- [ ] deriveSearchText builds ONE consistent string from title + tags + all body note texts (recipe root, section, step and ingredient note.text) + all ingredient display names
- [ ] deriveSearchText excludes step text (the step body is never part of the search text); filtering recipes by catalog ingredientId is a separate ID filter (ingredient-catalog-06)
- [ ] The ticket body documents that the database trigger maintaining recipes.search_text in organising-and-search-06 mirrors this exact composition (title + tags + all body note.text + all ingredient names, no step text) and the two must stay identical
- [ ] Pure domain: no Supabase, React or browser imports

## Likely files
- src/domain/recipe/derive.ts
- src/domain/recipe/derive.test.ts

## Estimate
About 150 lines of runtime code plus tests. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
