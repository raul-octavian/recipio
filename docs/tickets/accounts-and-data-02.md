# Profile: plan flag, recipe language, print defaults

Spec: ../specs/accounts-and-data.md
Depends on: accounts-and-data-01

## Outcome
Every signed-in user has exactly one profile row, created automatically at sign-up, holding the plan flag, the recipe language and the default print multiples, readable and updatable only by its owner.

## First test (write it red first)
In a Vitest database test, user B cannot read or update user A's profile.

## Acceptance criteria
- [ ] Migration `supabase/migrations/*_profiles_columns.sql` extends `profiles` (already created by `foundation-03` with `id uuid primary key references auth.users(id) on delete cascade` and `created_at`) by adding `plan text not null default 'personal'`, `recipe_language text not null default 'ro'`, `default_print_multiples numeric[] not null default '{1,1.5,2,3}'` (at most four selected multiples) and `updated_at`
- [ ] The profile row is created automatically for every new auth user by a trigger on `auth.users` (chosen over a client-side upsert so the row exists even if the first request fails); a Vitest database test proves a fresh sign-up receives its profile with the defaults
- [ ] RLS is owner-only for select and update (`auth.uid() = id`); Vitest database tests with two signed-in clients prove isolation for both reading and updating
- [ ] `recipe_language` is used ONLY for imports and AI translation; the app interface itself stays in English from `src/strings/en.ts`
- [ ] The settings label is exactly "Recipe language (used for imports and AI translation only)"
- [ ] Profile fields are exposed through a small typed helper with a mapper in `src/db/`, so the settings screen built in `accounts-and-data-07` can read and update `recipe_language` and `default_print_multiples` with no new schema work and no coupling to that ticket
- [ ] Vitest component test covers the helper's read and update calls and the exact label text

## Likely files
- supabase/migrations/*_profiles_columns.sql
- src/db/profile.ts
- src/db/profile.test.ts
- tests/db/profiles.test.ts

## Estimate
About 180 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
