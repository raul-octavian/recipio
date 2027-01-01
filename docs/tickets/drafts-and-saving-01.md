# Tables: recipes and recipe_drafts with RLS

Spec: ../specs/drafts-and-saving.md
Depends on: foundation-03, recipe-model-02

## Outcome
The `recipes` and `recipe_drafts` tables exist with a jsonb content body, a real `version` column for compare-and-swap and owner-only RLS; a draft is keyed by the ID its recipe has or will have, and a draft may exist before its recipe does.

## First test (write it red first)
In a Vitest database test against local Supabase, user B cannot read user A's recipe (red before the policies exist).

## Acceptance criteria
- [ ] Both tables are created in one migration: `recipes` with primary key `id uuid` (the UUID is generated on the client and matches the recipe body's identity) and `recipe_drafts` with primary key `recipe_id uuid` and NO foreign key to `recipes`, so a draft can be stored before its recipe and the primary key allows at most one draft per recipe
- [ ] `owner_id uuid not null references auth.users(id) on delete cascade` on BOTH tables
- [ ] Body content in jsonb; a separate version integer column (`version integer not null default 1`) on both tables for compare-and-swap - the body's `schemaVersion` is a separate body-shape field and is never this column
- [ ] `created_at` and `updated_at` timestamptz columns on both tables
- [ ] RLS owner-only on BOTH tables: separate select, insert, update and delete policies limited to `auth.uid() = owner_id`, so a user cannot read, insert, update or delete another user's recipes and cannot read, update or delete another user's drafts either (Vitest database tests with two signed-in clients cover both tables)
- [ ] TypeScript mappers in `src/db/` expose the row `id` and `recipe_id` as the branded `RecipeId` from `src/domain/ids.ts` per ADR 0002, converting to and from plain uuid strings at the wire boundary; the phantom `__brand` never appears in stored JSON or RPC arguments
- [ ] Generated database types updated through `npm run db:types`
- [ ] Only the owner-only policies above are added; no extra hard-delete path is introduced (used catalog ingredients are archived, never deleted, per `ingredient-catalog-01`)

## Likely files
- supabase/migrations/*_recipes.sql
- src/db/recipes.ts
- src/db/recipeDrafts.ts
- tests/db/recipes.test.ts

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
