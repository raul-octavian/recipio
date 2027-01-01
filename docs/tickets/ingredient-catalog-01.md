# Table: ingredients, owner-scoped, with RLS

Spec: ../specs/ingredient-catalog.md
Depends on: foundation-03

## Outcome
Each user can store their own ingredients, isolated from everyone else, with accent-insensitive name uniqueness enforced in the database.

## First test (write it red first)
In a Vitest database test, user B cannot read user A's ingredients.

## Acceptance criteria
- [ ] Columns per specs/ingredient-catalog.md: id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users on delete cascade, name text not null, name_normalized text not null (lower-cased, accent-folded, spaces collapsed), aliases text[] not null default '{}', default_unit text, density_g_per_ml numeric, density_source text default 'user', external_ref jsonb, nutrition jsonb, archived_at timestamptz, created_at and updated_at
- [ ] Unique (owner_id, name_normalized)
- [ ] name_normalized is maintained by a trigger-maintained column via a PL/pgSQL trigger (unaccent extension enabled), so the unique index on (owner_id, name_normalized) is valid and enforces 'Făină' = 'faina' uniqueness at database level, avoiding the unaccent() IMMUTABLE index pitfall
- [ ] RLS owner-only for select, insert and update (Vitest database tests with two signed-in clients); no delete policy is granted to the authenticated role, so hard delete is blocked and ingredients are archived via archived_at
- [ ] TypeScript mappers in src/db/ expose the row id as the branded CatalogIngredientId from src/domain/ids.ts (ADR 0002) and plain uuid strings at the wire boundary
- [ ] Generated types updated

## Likely files
- supabase/migrations/*_ingredients.sql
- tests/db/ingredients.test.ts
- src/db/ingredients.ts

## Estimate
About 180 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
