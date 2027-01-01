# ADR 0001: How recipes and ingredients are stored

Status: accepted (2026-12-26), **amended 2026-12-31** (see the amendment block below): D2 with user-scoped ingredients only. Starter packs, external lookups, nutrition values and a shared catalog are deferred, with no tickets in the current scope.

## Amendment 2026-12-31 (owner-approved)
The original decision stands. These details are now fixed:
- `amount` is a **number** (`amount?: number`), optional, omitted when unknown ("to taste"). Unit is an optional **free-text string** as typed; the 12 canonical units are offered in the Select plus custom entry, and converters act on canonical units only.
- `name` is **always stored** on every ingredient row as a display-name snapshot (from the catalog when linked, or typed text when unlinked). Archived or renamed catalog ingredients therefore never break view or print.
- Body notes are a single embedded optional **`note`** object `{ text, important, doAhead }` on the recipe root, a section, a step and an ingredient. There is no `notes` array and no `notes` table.
- `schemaVersion` lives in the jsonb body (body-shape version only). The compare-and-swap `version` is a **real integer column** on `recipes` and on `recipe_drafts`, not a field inside jsonb.
- **Unlinked rows are allowed at Save** (`ingredientId` optional, `name` required). The save integrity check verifies only that a present `ingredientId` exists and belongs to the owner.
- QuickAdd auto-links an exact normalised name match to a catalog `ingredientId`; otherwise the row stays unlinked and offers "Link or create".
- Search is split: **text search** (`search_text`, `unaccent` + `simple`) covers title, tags, body note texts and ingredient display names; **filter by catalog ID** uses a GIN `jsonb_ops` index on `recipes.content` with containment on the full nested path `{"ingredientGroups":[{"ingredients":[{"ingredientId":"..."}]}]}`. Unlinked rows are found by text search on their `name`.
- Ticket references in the Consequences section are replaced with the real current slugs.

## Context
The plan stored each recipe as header columns plus one jsonb body. Concerns: searching, updating one value, typing the body, and (new) ingredient naming consistency, autocomplete, density and later macros and stock.

## Facts
- Postgres type is `jsonb`. Any update rewrites the whole jsonb value; a partial update saves network only. A body is roughly 5 to 20 KB.
- supabase-js cannot patch inside a jsonb column; that needs a database function.
- Supabase generated types give jsonb columns the loose `Json` type; override with our Zod-inferred type. `pg_jsonschema` can enforce a schema in a CHECK constraint.
- A jsonb column cannot hold foreign keys, so references to other tables are checked by our own code.

## Options
- A. One jsonb body with free-text ingredient names (original plan).
- B. Fully normalised recipe tables.
- C. A plus a derived `recipe_ingredients` table (rejected: two sources of truth).
- D. Ingredient catalog as a table; recipe stays a document that references catalog IDs (proposed).

## Decision: D2 (user-scoped, locale-free ingredient catalog)
Normalise the things that exist on their own (ingredients, categories); keep the recipe body a document.
- `ingredients` belongs to one user (`owner_id not null`). Columns: id, name (as typed, any language), name_normalized (lower case, accents removed, spaces collapsed), aliases text[], default_unit (nullable), density_g_per_ml (nullable), density_source (user for now), external_ref jsonb (nullable, unused now), nutrition jsonb (nullable, unused now), archived_at. Unique on (owner_id, name_normalized). There is no language column and no names table.
- A new account starts with no ingredients. The picker creates one inline in a tap (name and unit prefilled). Imports that find unknown names offer "Create 4 new ingredients" at review.
- Recipe ingredient row inside the body: `{ id, ingredientId?, name, amount?, unit?, note?, doAhead, doesNotScale }`.
  - `id` is the **instance `id`** in this recipe (`IngredientInstanceId`).
  - `ingredientId` is the optional **catalog `ingredientId`** (`CatalogIngredientId`) pointing at the user's ingredient row.
  - `name` is the always-stored display-name snapshot (from the catalog when linked, or the typed text when unlinked).
  - `amount` is an optional number, omitted when unknown; `unit` is optional free text.
  - `note` is the singular embedded `Note` object.
  Amount and unit are stored as typed; display conversion never overwrites them.
- Body notes: singular optional `note?: { text, important, doAhead }` on the recipe root, on each section, on each step and on each ingredient. No `notes` array, no `notes` table, no polymorphic foreign keys.
- Ingredient groups in the body use the key `ingredientGroups` with the shape `{ name, ingredients: [...] }` (default groups Dry and Wet, no group `id`).
- Search is split in two:
  - **Text search:** a derived `search_text` column on `recipes` only (drafts are never searched), maintained by a Postgres trigger from `content` and mirrored by the pure `deriveSearchText` in the domain layer. It contains title, tags, every body `note.text` and every ingredient display `name`. It is queried with `unaccent` + the `simple` text-search config, so "făină" matches "faina" and mixed RO/EN text works. Step text is not included.
  - **Filter by catalog ID:** the picker resolves a typed name to catalog `ingredientId` value(s) and filters recipes by jsonb containment on the **full nested path** `{"ingredientGroups":[{"ingredients":[{"ingredientId":"<catalog-uuid>"}]}]}` using a GIN `jsonb_ops` index on `recipes.content`. No derived ingredient table. Unlinked free-text rows have no `ingredientId` and are found through text search on their `name`.
- Matching is accent-insensitive and case-insensitive and also checks aliases, with a "did you mean" check against similar names when creating.
- Integrity: both promotion functions — `save_draft` for a new recipe and `save_draft_edit` for an existing one — check that, **where `ingredientId` is present**, it exists in `ingredients` and belongs to the recipe owner. Unlinked rows pass integrity but get no density. Archiving an ingredient never breaks existing saved recipes: the save check tests existence and ownership, **not** `archived_at`, so an old recipe with a newly archived ingredient can still be re-saved. The picker lists non-archived ingredients for new links. Ingredients used by recipes are archived, never hard-deleted. A merge-duplicates tool comes later.
- Typed body: the Zod type overrides the generated `Json`; the body carries `schemaVersion`, while `version` is a real integer column with compare-and-swap on updates (`UPDATE ... WHERE version = expected` plus atomic increment, on both `recipes` and `recipe_drafts`).
- IDs in TypeScript are branded nominal types with a phantom `__brand` key (see ADR 0002). JSON on disk and in Postgres stays plain strings; the brand is erased before serialization.
- Autocomplete: the user's ingredients are cached in memory **and** persisted to device storage, and filtered locally, so the picker is instant and readable offline (editing is disabled offline).
- Density: the user can set it on their own ingredient; approximate conversion reads it. No built-in table in the POC.

### Future / deferred (no current tickets)
- Optional starter packs: a user could import a pack of common ingredients (with densities) into their own list, in the language they choose. Packs are content, not a constraint; nothing depends on a language.
- External lookups and macros: a user-initiated "Find nutrition" search could query an external source and store the chosen values plus `external_ref` and `density_source`. USDA FoodData Central would be first (public domain, CC0, has portion weights); Open Food Facts later after a licence check (ODbL, share-alike on derived databases). AI may only translate the search term; values come from the source and the user confirms.
- A shared catalog could be added later by letting `owner_id` be null (system rows) or by importing a shared recipe and matching its names to the user's own ingredients.

## Consequences
- `docs/specs/ingredient-catalog.md` owns the catalog, sliced into exactly these nine tickets, each one PR:
  - `ingredient-catalog-01`: `ingredients` table, owner-scoped, with RLS
  - `ingredient-catalog-02`: name normalisation and matching (domain)
  - `ingredient-catalog-03`: ingredient loader, in-memory index and device cache
  - `ingredient-catalog-04`: IngredientPicker with inline create and QuickAdd auto-link wiring
  - `ingredient-catalog-05`: save-time integrity check for catalog ingredient IDs (both promotion functions)
  - `ingredient-catalog-06`: search recipes by catalog ingredient ID (GIN containment on the full path)
  - `ingredient-catalog-07`: density on the ingredient and approximate conversion
  - `ingredient-catalog-08`: create unknown ingredients at import review
  - `ingredient-catalog-09`: My ingredients management screen (`/organise/ingredients`)
- These decisions also shape `recipe-model-02` (body schema, notes, `uses`, ingredient row), `recipe-model-03` (derived values and `deriveSearchText`), `recipe-model-04` (typed body over generated `Json`), `design-system-and-app-shell-09` (QuickAdd parser, pure domain), `recipe-editor-and-view-04` and `recipe-editor-and-view-10` (ingredient rows, picker integration, ingredient EditSheet), `units-scaling-03` and `units-scaling-06` (density conversion and the display unit switch), `organising-and-search-06` (`search_text` trigger and search UI) and the import tickets `imports-and-origin-05`, `-06`, `-07`, `-08`, `-11`, `-12`.
- **Deferred with no tickets in the current scope:** starter packs, external lookups (USDA, Open Food Facts), nutrition values, and a shared catalog. The column slots (`external_ref`, `nutrition`, `density_source`) stay nullable and unused so those can be added later without a reshape.
- No cross-user consistency of ingredient names, by choice: every cook's list is their own.
