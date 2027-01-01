# Ingredient catalog (user-scoped)

## Problem
Ingredient names typed freely drift ("flour", "Flour", "plain flour"), so autocomplete, search by ingredient, density for cups to grams and later macros have nothing stable to attach to. We give every user their own ingredient list that recipes reference by ID. In scope: the table, matching, an instant picker with inline create, a device cache, save integrity, search by ingredient ID, density on the ingredient, import review linking, a management screen. Out of scope for now (deferred, no tickets): starter packs, external lookups (USDA, Open Food Facts), nutrition values, a shared catalog, merging duplicates.

## Discovery
- Files: `src/domain/ingredients/` (pure normalisation and matching index), `src/app/ingredients/` (loader, device-cache adapter, picker, My ingredients screen), `src/components/recipe/IngredientPicker.tsx`, `supabase/migrations/*_ingredients.sql`.
- Flows: type an ingredient in the editor, pick or create it; QuickAdd parses a line and auto-links an exact match, or offers "Link or create"; import review offers to create unknown names; search finds recipes by catalog ingredient ID; edit density on an ingredient; manage the list (rename, aliases, default unit, archive/unarchive).
- Views: IngredientPicker (inside the ingredient EditSheet and behind QuickAddLine), the inline "Link or create" affordance on an unlinked row, the "My ingredients" screen at `/organise/ingredients`.
- Data: `ingredients` table owned by a user; the recipe body holds, per ingredient row, an instance `id` and an optional catalog `ingredientId`.

## Decisions
- User-scoped only (`owner_id not null`). A new account has no ingredients. No language or locale on ingredients.
- Columns: id, owner_id, name (as typed), name_normalized (lower case, accents removed, spaces collapsed), aliases text[], default_unit (nullable), density_g_per_ml (nullable), density_source (user for now), external_ref jsonb (nullable, unused now), nutrition jsonb (nullable, unused now), archived_at. Unique on (owner_id, name_normalized).
- **Naming rule (`CONTEXT.md`, ADR 0002):** always distinguish the **catalog `ingredientId`** (`CatalogIngredientId`, the `ingredients.id` a row links to) from the **instance `id`** (`IngredientInstanceId`, unique per ingredient row inside one recipe body). Never write bare "ingredient ID" where the meaning is ambiguous.
- Recipe ingredient row in the body: `{ id, ingredientId?, name, amount?, unit?, note?, doAhead, doesNotScale }`. `ingredientId` links to the catalog and is **optional**; `name` is **always required** — the display-name snapshot, taken from the catalog when linked or typed when unlinked, kept as a snapshot unless the row is re-picked, so archived or renamed catalog items never break view or print. `amount` is an optional number, `unit` an optional free-text string, `note` the singular embedded `Note` object. `doAhead`/`doesNotScale` default to `false`.
- **Unlinked rows are allowed at Save.** Unlinked rows pass the integrity check but get no density.
- `amount` is an optional number (numeric JSON value, omitted for amounts like "to taste"); `unit` is a free-text string stored as typed (canonical 12 units in the Select plus custom entry). Conversion/scaling never mutates stored values. The ingredient's `default_unit` only prefills the editor.
- Matching ignores case and accents and checks aliases. Creating a lookalike shows "did you mean".
- The user's ingredients are loaded once, filtered on the device, and **cached in memory and persisted to device storage** (IndexedDB or localStorage through an adapter in `src/app/ingredients/` or `src/offline/`; the pure index stays in `src/domain/ingredients/`), so autocomplete is instant and, after a page reload, the catalog snapshot is available from the device cache. The offline picker is read-only, because editing is disabled offline; the cache refreshes when online.
- **QuickAdd linking:** the pure domain QuickAdd parser (`design-system-and-app-shell-09`) parses a line into `{amount?, unit?, name}`. The app layer then resolves the parsed `name` case/accent-insensitively plus aliases through the `ingredient-catalog-03` index: an **exact normalised match auto-links `ingredientId`** (keeping `name` as the snapshot); an ambiguous or missing match leaves `ingredientId` unset and shows an inline **"Link or create"** affordance on the row (and inside the ingredient EditSheet through `IngredientPicker`).
- **Search by ingredient ID:** the picker resolves a name to catalog `ingredientId` value(s), and recipes are found by jsonb containment on the **full nested path** `{"ingredientGroups":[{"ingredients":[{"ingredientId":"<catalog-uuid>"}]}]}` with a GIN `jsonb_ops` index on `recipes.content`. No derived ingredient table. The query must run against the nested path, not the root. Unlinked free-text rows have no `ingredientId` and are found through text search on their `name` instead.
- **Integrity:** both promotion functions — `save_draft` (new recipe) and `save_draft_edit` (existing recipe) — check that, **where `ingredientId` is present**, it exists in `ingredients` and belongs to the recipe owner, for new **and** existing recipes. The check is existence and ownership, **not** `archived_at`, so archiving an ingredient never breaks an existing saved recipe and such a recipe can still be re-saved. The picker lists non-archived ingredients for new links. Ingredients used by recipes are archived, never hard-deleted.
- **Density:** `ingredient-catalog-07` owns the density field UI on the ingredient and the density conversion integration; `ingredient-catalog-04` owns the `default_unit` prefill. Approximate conversion reads the linked ingredient's density; there is no built-in table in the POC.
- `ingredient-catalog-09` (My ingredients) owns the management screen at `/organise/ingredients`: edit name, aliases, default unit and archive status, with a show/hide archived filter; it **reuses the density editor from `ingredient-catalog-07`** rather than writing a second density form.

## Acceptance criteria
- [ ] "Făină" and "faina" normalise to the same value; creating the second is blocked with a pointer to the first.
- [ ] A user cannot read or change another user's ingredients (Vitest database tests).
- [ ] Typing in the picker shows matching ingredients instantly with no request after the first load; a name with no match offers "Create".
- [ ] Creating an ingredient inline takes one tap and prefills name and default unit.
- [ ] After a page reload the catalog is available from the device cache without a network call (read-only while offline).
- [ ] QuickAdd "200 g flour" with a matching catalog entry creates the row linked by `ingredientId` and keeps the name snapshot; with no match the row is unlinked and shows "Link or create".
- [ ] Save fails with a clear message if a present `ingredientId` does not exist or is not the owner's, on both the new-recipe and the existing-recipe save paths; an unlinked row with only a `name` saves fine.
- [ ] Archiving an ingredient used in recipes keeps those recipes intact and they can still be saved.
- [ ] Searching "cinnamon" finds recipes that contain that catalog ingredient, including when the ingredient sits in a non-default group.
- [ ] Cups to grams works when the ingredient has a density and says "needs density" when not.
- [ ] `/organise/ingredients` lists the user's ingredients with search, can edit name, aliases and default unit, can archive and unarchive, and can show or hide archived items (reusing the density editor from `ingredient-catalog-07`).

## Test plan
Vitest domain tests for normalisation, matching and the QuickAdd name resolution (test first); Vitest database tests against local Supabase for RLS, uniqueness and the integrity check on both promotion functions (required in CI from `foundation-03`); component tests for the picker and the My ingredients screen. The ID-search database test must include two groups and several ingredients so a naive root-level containment query cannot pass. Not tested: external services (none in scope).

## Risks and open questions
- Duplicate ingredients across a user's list; a merge tool comes later and must rewrite catalog ingredient IDs inside many recipe bodies.
- Starting empty adds friction at first use; mitigated by inline create and QuickAdd auto-link. Starter packs are deferred with no tickets.
- No cross-user consistency; importing a shared recipe later would mean matching names to the importer's own ingredients.
- Deferred future considerations (explicitly no tickets in the current scope): starter packs (USDA data is public domain under CC0), external lookups (Open Food Facts needs a licence check because of ODbL), shared catalog by allowing a null owner, nutrition values.

## Size and slicing
9 tickets. Each is one PR targeting under 300 lines of handwritten runtime code and never over 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded); smoke tests written red-first with Vitest, with exhaustive edge cases in adjacent follow-up test tickets where listed.

- ingredient-catalog-02: Name normalisation and matching (domain)
- ingredient-catalog-01: Table: ingredients, owner-scoped, with RLS
- ingredient-catalog-05: Save-time integrity check for ingredient IDs
- ingredient-catalog-03: Ingredient loader, in-memory index and device cache
- ingredient-catalog-04: IngredientPicker with inline create and QuickAdd auto-link wiring
- ingredient-catalog-07: Density on the ingredient and approximate conversion
- ingredient-catalog-06: Search recipes by ingredient ID
- ingredient-catalog-09: My ingredients screen
- ingredient-catalog-08: Create unknown ingredients at import review
