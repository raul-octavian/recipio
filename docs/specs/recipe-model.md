# Recipe model: the one shape

## Problem
Every part of the app (editing, search, scaling, print, AI help, imports) must read and write the same recipe data, whatever way a recipe got in. Today there is no shared definition, so each feature would invent its own. We solve the data shape and its validation rules, not any screen. In scope: the types, the branded ID types, the saved-versus-draft validation, derived values (total time, Before-you-start items, search text). Out of scope: storage, UI, conversion and scaling logic.

## Discovery
- Files: `src/domain/recipe/` (schema, types, derive, quickAdd), `src/domain/ids.ts` (branded ID types, ADR 0002), `src/db/recipeBody.ts` (typed mapper over the generated `Json`), tests beside them.
- Flows: used by every flow; the key one is draft (all optional) to saved (strict) at Save.
- Views: none directly.
- Data: maps to a recipe row (header columns, including the real `version` column) plus a `content` jsonb body, see `docs/adr/0001-recipe-storage.md`. The same Zod schema validates draft, saved and imported data. The design fixtures in `docs/design/fixtures/` follow this shape for body fields; display-only fields in those fixtures (such as `cook` on `home.json`) are derived display data and are never stored in `content`.

## Decisions
- One schema, two strictness levels: `DraftRecipe` (every field optional) and `SavedRecipe` (required: title, at least one ingredient, at least one step). Reason: drafts are incomplete by nature; saved recipes must be dependable.
- A recipe is one portion. `servings` says how many servings one portion makes.
- Ingredient groups live at recipe level under the key `ingredientGroups`, each `{ name, ingredients: [...] }` (Dry and Wet by default; more addable; no group `id` — this matches `docs/design/fixtures/cozonac.json`). Sections hold steps and only reference ingredient **instance** IDs through `uses`.
- Ingredient row: `{ id, ingredientId?, name, amount?, unit?, note?, doAhead, doesNotScale }`.
  - `id` is the **instance `id`** (`IngredientInstanceId`), unique in this recipe body.
  - `ingredientId` is the optional **catalog `ingredientId`** (`CatalogIngredientId`) pointing at the user's `ingredients` row. Unlinked rows are allowed at Save.
  - `name` is **always required** — a display-name snapshot taken from the catalog when linked, or the typed text when unlinked, kept as a snapshot unless the row is re-picked, so archived or renamed catalog ingredients never break view or print.
  - `amount` is an optional **number**, omitted when unknown ("to taste"); `unit` is an optional free-text string; both stored as typed.
  - `doAhead` and `doesNotScale` default to `false` in Zod.
- `uses` on a section is `IngredientInstanceId[]` in TypeScript and plain strings in JSON. It references instance `id` values from **any group** in the same recipe; validation rejects unknown instance IDs. It never holds catalog IDs and never `{id,name}` objects.
- Timings are a list of `{label, minutes}`; total is derived, never stored.
- Optional oven block: `temperature`, `unit: 'C' | 'F'`, `preheatFirst`.
- **Note** (body note) is one optional object `{ text: string, important: boolean, doAhead: boolean }` (flags `.default(false)`), attached as a singular `note?: Note` field on the **recipe root, a section, a step, and an ingredient**. There is no separate notes list and no `notes` array. Shown highlighted when `important`; on an ingredient, `note.text` renders inline after the ingredient name.
- Images are one list: `{id, path, role: main|step|plating|original, print, placement}` (`id` is an `ImageId` brand in TS; `path` is the private Storage key, resolved to signed URLs for display). Placement is the header, a section or a step.
- Origin is metadata on the recipe: `type: manual|text|image|url`, a reference to the saved original, and the source URL for links.
- Ingredient flags on the row: `doAhead`, `doesNotScale`.
- Category is exactly one (with one nesting level); tags are any number. The stored body field is `categoryId?: CategoryId` (a plain UUID string in JSON, branded `CategoryId` in TypeScript). A category path label such as `"Cakes & bakes > Holiday"` is display-only (resolved from `categories`) and is never persisted in `content`.
- Each recipe has one language.
- The body carries `schemaVersion` (integer, body-shape version only). The compare-and-swap `version` is a **real integer column** on `recipes` and `recipe_drafts`, never a field inside jsonb.
- Branded ID types (ADR 0002, `docs/adr/0002-branded-id-types.md`): `RecipeId`, `CatalogIngredientId`, `IngredientInstanceId`, `SectionId`, `StepId`, `ImageId`, `CategoryId`, `NoteId`, `OwnerId` in `src/domain/ids.ts`, using the phantom `__brand` key and the `brandedUuid<B>()` Zod helper. `__brand` never exists at runtime and is never serialized into JSONB, PostgREST rows, RPC arguments or URLs.
- `deriveSearchText` is a pure domain function that builds the exact text string used for search: title + tags + every body `note.text` + every ingredient display `name`, lower-cased and accent-stripped for the search column. The Postgres trigger that maintains `recipes.search_text` mirrors this composition (see `organising-and-search-06`); the two must stay identical, and the DB side uses `unaccent` + the `simple` text-search config.
- Before-you-start is derived from: the oven block when `preheatFirst`, ingredient rows flagged `doAhead` (showing `note?.text`), and any entity whose `note.doAhead` is true — **deduplicated per item**, so an ingredient carrying both flags appears once.

## Acceptance criteria
- [ ] A complete recipe passes `SavedRecipe` validation; missing title, zero ingredients or zero steps fail with clear messages.
- [ ] The same data with gaps passes `DraftRecipe`.
- [ ] Section `uses` references that point to unknown ingredient **instance** IDs are rejected (the check is about instance `id` values, not catalog `ingredientId` values).
- [ ] An ingredient row with no `ingredientId` (unlinked) and a `name` is valid for both draft and saved.
- [ ] `Note` has `important` and `doAhead`, both defaulting to `false`, and can sit on the recipe root, a section, a step and an ingredient.
- [ ] Total time equals the sum of timings; an empty list gives no total.
- [ ] Before-you-start returns the oven preheat (if `preheatFirst`) and every do-ahead ingredient or note, deduplicated per item, in a stable order.
- [ ] `deriveSearchText` includes title, tags, body note texts and ingredient display names, and does **not** include step text.
- [ ] Parsing a body yields branded ID types, and serializing it back produces plain strings with no `__brand` anywhere in the JSON.

## Test plan
Behaviour tests per rule above with Vitest in the node environment, plus one round-trip test (parse, serialize, parse) asserting that serialized JSON contains no `__brand`. Smoke and happy-path cases ship with each PR; the exhaustive edge cases for notes, `uses` cross-checks, amount/number boundaries and branded parsing land in the adjacent follow-up ticket `recipe-model-05`. Not tested: UI and database.

## Risks and open questions
- Schema will change once real recipes are entered. Keep a `schemaVersion` number in the content body from day one.
- Her real multi-part recipes (dough plus filling) may strain the section model. Check three of them before locking the schema. `cozonac.json` already exercises a third "Filling" group, so groups beyond Dry/Wet are supported.
- Closed: whether step text is searched — **no**, `search_text` excludes step text (decided 2026-12-31).

## Size and slicing
5 tickets. Each is one PR targeting under 300 lines of handwritten runtime code and never over 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded); smoke tests written red-first with Vitest, with exhaustive edge cases in adjacent follow-up test tickets where listed.

- recipe-model-01: Core recipe schema with draft and saved strictness
- recipe-model-02: Schema: notes, images, timings, oven, origin, language, references
- recipe-model-05: test: exhaustive recipe body schema, notes and uses edge cases
- recipe-model-03: Derived values: total time, before-you-start, search text
- recipe-model-04: Typed recipe body: Zod type over the generated Json
