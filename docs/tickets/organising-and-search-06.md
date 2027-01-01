# Search by title, ingredient, tag and note

Spec: ../specs/organising-and-search.md
Depends on: organising-and-search-05, ingredient-catalog-06, drafts-and-saving-01, recipe-model-03

## Outcome
She can search saved recipes by title, tags, body note text and ingredient name using accent-insensitive full-text search, composed with the picked catalog-ingredient ID filter. A database trigger keeps the derived search_text column synchronized.

## First test (write it red first)
In a local-Supabase Vitest database test, searching `cinnamon` returns a saved recipe whose ingredient name is `cinnamon`, including an unlinked row, while a recipe containing cinnamon only in step text is not returned.

## Acceptance criteria
- [ ] Migration adds `search_text text not null default ''` to recipes, backfills existing saved recipes and installs a trigger on INSERT and content UPDATE. recipe_drafts is not modified or searched.
- [ ] The trigger builds one search_text string from title, tag elements, every body note.text at recipe root/section/step/ingredient level and every ingredient row.name across all ingredientGroups. Step.text is excluded. Its field order and separator match the exact deriveSearchText composition from recipe-model-03; a shared sample body is asserted to produce the same expected string in Vitest and the database.
- [ ] The migration installs unaccent if absent and defines `public.immutable_unaccent(text)` as IMMUTABLE, STRICT and parallel-safe with a fixed search_path. The extension is installed in public and the wrapper calls `public.unaccent('public.unaccent'::regdictionary, input)` so the schema-qualified function and dictionary are explicit.
- [ ] A GIN expression index uses `to_tsvector('simple'::regconfig, public.immutable_unaccent(search_text))`. Search input is parsed with `plainto_tsquery('simple'::regconfig, public.immutable_unaccent(query))`; raw user text is never cast to tsquery, so punctuation and special characters do not cause SQL syntax errors.
- [ ] Searching `cinnamon` matches linked or unlinked ingredient names and note text, but not a match that occurs only in step text. An empty or whitespace query is treated as no text filter rather than as a syntax error.
- [ ] Romanian integration test: searching `faina` finds a saved recipe with `Făină`, and searching `făină` finds a saved recipe with `faina`; mixed Romanian/English words use the simple configuration without English stemming.
- [ ] Queries read saved `recipes.content` only. Brand-new drafts never appear; a saved recipe with a pending edit draft is matched by its saved title, tags, notes and ingredient names, and the picked catalog-ID filter finds it only if the saved body contains that ID.
- [ ] Text search composes with the optional picked-ingredient filter from ingredient-catalog-06 using AND semantics and the full nested ingredientGroups containment path. Unlinked rows have no catalog ingredientId and remain findable by text search on name.
- [ ] The Home search input executes the query and P2's flat results render the searched recipe rows. When nothing matches, the empty state names the searched term and offers `Clear filters`, wired to the Home reset callback that organising-and-search-07 completes for tag and URL state.

## Likely files
- supabase/migrations/*_search.sql
- tests/db/search.test.ts
- src/db/searchRecipes.ts
- src/app/home/Search.tsx
- src/app/home/Search.test.tsx

## Estimate
About 260 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
