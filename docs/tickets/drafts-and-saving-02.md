# Database rules: required fields on saved recipes and valid draft bodies

Spec: ../specs/drafts-and-saving.md
Depends on: drafts-and-saving-01

## Outcome
The database refuses a saved recipe that is missing a title, an ingredient or a step, while `recipe_drafts` deliberately accepts an incomplete body. The one-draft-per-recipe rule comes from the primary key created in `drafts-and-saving-01` and is not re-created here.

## First test (write it red first)
Inserting a saved recipe with no steps fails with a clear error naming the missing fields.

## Acceptance criteria
- [ ] A PL/pgSQL `BEFORE INSERT OR UPDATE` trigger function on `recipes` validates the jsonb body on direct inserts AND on updates: a non-empty `title` after trimming, at least one ingredient across `content -> 'ingredientGroups' -> 'ingredients'`, and at least one step across `content -> 'sections' -> 'steps'`
- [ ] On failure the function raises an exception with a specific SQLSTATE (`23514`) and a message naming the missing fields (title, ingredient, step), so callers and the UI can show a clear error
- [ ] The migration adds only the validation trigger and its function: the `version` column, the primary keys and the RLS policies from `drafts-and-saving-01` are NOT duplicated or re-created
- [ ] `recipe_drafts` allows incomplete content: every body field may be absent or empty and the database accepts a partial jsonb body; item-level id presence and valid field types are validated client-side by the Zod schema in `recipe-model-02`, and the database accepts the partial document
- [ ] A second draft row for the same `recipe_id` is refused with a primary-key violation by the constraint already created in `drafts-and-saving-01` - proven by a test, with no new constraint added here
- [ ] Vitest database tests cover each rule: missing title, missing ingredient, missing step, an update that removes all steps, a partial draft body accepted, and a duplicate draft refused

## Likely files
- supabase/migrations/*_recipe_rules.sql
- tests/db/recipe_rules.test.ts

## Estimate
About 170 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
