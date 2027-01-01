# Categories table and English defaults at sign-up

Spec: ../specs/organising-and-search.md
Depends on: accounts-and-data-01, drafts-and-saving-01, recipe-model-02

## Outcome
The database has owner-scoped categories with one nesting level, English defaults for every new account, CategoryId mapping and an owner-checked deletion guard used by the category UI in organising-and-search-08.

## First test (write it red first)
In a local-Supabase Vitest database test, inserting a new auth user creates exactly the five English default categories owned by that user.

## Acceptance criteria
- [ ] `categories` has `id uuid` primary key, `owner_id uuid not null` referencing auth.users with ON DELETE CASCADE, required non-blank `name text`, and nullable `parent_id uuid` referencing categories(id) with ON DELETE RESTRICT.
- [ ] Sibling names are unique per owner and parent regardless of case or surrounding whitespace. Use a unique expression index on `(owner_id, COALESCE(parent_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(btrim(name)))`; the null-parent sentinel prevents duplicate top-level names.
- [ ] CHECK `parent_id IS NULL OR parent_id <> id` prevents self-parenting. A database trigger additionally rejects cross-owner parents, a parent that already has a parent, and assigning a parent to a category that already has children, so both new and reparented trees remain one level deep.
- [ ] Owner-only select, insert, update and delete RLS uses `auth.uid() = owner_id` and WITH CHECK for writes. Two signed-in Vitest clients prove user B cannot read, rename, reparent or delete user A's categories.
- [ ] An AFTER INSERT trigger on auth.users, ordered after the profile initialisation trigger from accounts-and-data-01, uses a security-definer function with a fixed search_path and inserts flat English defaults `cakes & bakes`, `stew`, `soup`, `pickle` and `jams`. Seeding is idempotent and creates no sample recipes.
- [ ] Default categories and sample tag examples are English. Example tags such as `italian` and `no-bake` remain recipe-content examples from the pure tag helpers; this migration creates no separate tags table and does not automatically assign tags to a new user.
- [ ] The migration provides `delete_category(category_id)` as an authenticated RPC with explicit auth.uid() ownership checks and a fixed search_path. It refuses deletion when owned saved recipes contain that root `content.categoryId` UUID or when child categories exist, reports the reason and usage count, and otherwise deletes the owner's category.
- [ ] Because categoryId lives in recipe JSONB, there is no invalid SQL FK from content to categories. The RPC containment check uses a string UUID in `recipes.content`; it cannot be bypassed by calling the database function directly, and ON DELETE RESTRICT still protects child categories.
- [ ] The src/db mapper layer returns branded `CategoryId` values in TypeScript and accepts/returns plain UUID strings at the DB/JSON wire boundary per ADR 0002; the phantom __brand is never serialised. Vitest database tests cover defaults, nesting, sibling uniqueness, owner RLS and delete_category in-use, child and cross-owner refusals.

## Likely files
- supabase/migrations/*_categories.sql
- src/db/categories.ts
- tests/db/categories.test.ts

## Estimate
About 240 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
