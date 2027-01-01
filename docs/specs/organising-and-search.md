# Organising and search

## Problem
Each cook catalogs differently and she needs to find a recipe fast, including "everything with cinnamon". We solve categories, tags, a table of contents and search. In scope: categories with one nesting level, tags, English defaults, the home table of contents, search, tag filters. Out of scope: translated default names, meal planning, sharing.

## Discovery
- Files: `src/domain/organising/` (pure tag normalisation, filter helpers), Home screen and Organise page under `src/app/`, search migrations and RPC/query helpers in `supabase/migrations/`.
- Flows: create, rename or nest categories; assign one category (or move a recipe to another category before a category deletion) and any number of tags; browse the home table of contents; filter by tags; search text or filter by picked catalog ingredient ID. Drafts tab opens `/?status=draft`.
- Views: Home (contents grouped by category, URL-driven Drafts chip, RediscoverStrip and FinishTheseCard only when feature flag `cookLog` is on), search results, filter chips, Organise page at `/organise` (reachable on phone from Home top-bar overflow menu and on desktop from the sidebar links, also linking to My ingredients at `/organise/ingredients`).
- Data: `categories` (owner-scoped, name, optional `parent_id` one level deep, RLS), `tags` on the recipe content (`text[]` in body or header per existing `recipe-model` decision — keep one consistent place and document), derived `search_text` column on `recipes` maintained by trigger from `content` and indexed for Postgres full-text search with `unaccent` + `simple` config; GIN `jsonb_ops` index on `recipes.content` for catalog `ingredientId` containment queries.

## Decisions
- Exactly one category per recipe, one nesting level (a category may have children, children cannot). Reason: a recipe appears once in the table of contents. Category identity uses `CategoryId` branded IDs in TypeScript and stores `categoryId?: CategoryId` (plain string UUID in JSON) in the recipe body; display path labels are derived from `categories`, never stored as a second persisted category string.
- Default categories at sign-up stay **English** ("cakes & bakes", "stew", "soup", "pickle", "jams" and a few example tags), created as real rows at sign-up and renameable — UI text and default category names are English even when recipes are written in Romanian. Tag suggestions deduplicate case-insensitively ("Italian" suggests existing "italian").
- Tags combine conjunctively (all selected tags must match).
- **Text search** covers **title + tags + body note `text` values + ingredient display `name` strings** on saved `recipes` only (brand-new drafts and pending draft bodies are never searched — search always reads saved `content`). The derived `search_text` column (populated by a database trigger from `content`, mirrored in composition by the pure domain `deriveSearchText` helper) uses Postgres **`unaccent` + `simple` text-search configuration**, so Romanian diacritics match with or without accents ("făină" finds "faina" and vice versa) and mixed Romanian/English recipes are not mangled by English-only stemming. Step text is excluded from `search_text`. `deriveSearchText` lives in `recipe-model-03`; the `search_text` migration/trigger and `tsvector` index live in `organising-and-search-06`.
- **Search by catalog ingredient ID** (`ingredient-catalog-06`, used by the search UI for exact ingredient filtering): the picker/autocomplete resolves typed text to the user's `CatalogIngredientId`(s), and queries use **jsonb containment on the full nested path**: `content @> '{"ingredientGroups":[{"ingredients":[{"ingredientId":"<catalog-uuid>"}]}]}'` backed by a GIN index with `jsonb_ops` on `recipes.content`. Unlinked rows (no `ingredientId`) are found by text search on their stored `name` instead. `organising-and-search-06` composes text search (and optional picked-ID filter from `ingredient-catalog-06` — topological dependency allowed because `ingredient-catalog-06` comes right before `organising-and-search-06` in INDEX).
- **Drafts and Home visibility:** brand-new drafts (no saved recipe) never appear in the main Home list or search; saved recipes with a pending edit draft stay on Home marked "Draft pending" (list and search show the saved version; opening the row opens the working copy `/recipes/:id`). Drafts chip links to `/?status=draft`, shows the pending count on the chip only, and shows empty state "Nothing waiting" when there are none. Home first-run state ("Add your first recipe") shows large buttons only for ways enabled by feature flags (POC: Type it in -> `/add` or direct type-in entry consistent with `/add` flow); unbuilt import ways are hidden via feature flags, never shown disabled. Home with no search results states what was searched and offers "Clear filters".
- **Category management slicing and deletion rule:** `organising-and-search-02` covers CategoryTree display, create, rename and one-level nesting; new `organising-and-search-08` covers assigning/moving a recipe's category and blocking category deletion while in use (default rule: **deletion of a category that has recipes is blocked** until recipes are moved to another category or uncategorised, with a clear message naming the count). Both are linked from phone Home overflow and desktop sidebar.
- Ordering/sizing: target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests and declarative schemas excluded); smoke tests written red-first in Vitest, exhaustive edge cases in adjacent indexed `test:` follow-ups where listed.

## Acceptance criteria
- [ ] A recipe can have one category (or child category one level deep) and many tags.
- [ ] Renaming a category updates the contents everywhere; a category used by recipes cannot be deleted until its recipes are moved or cleared (UI explains why).
- [ ] Searching "cinnamon" finds recipes with that ingredient `name` (linked or unlinked); searching "faina" finds a Romanian recipe with "Făină" and vice versa (Vitest database integration test with Romanian fixture data).
- [ ] Text search matches title, tags, body note texts and ingredient names, and never returns step-only text or draft-only bodies.
- [ ] Filtering by a picked catalog `ingredientId` uses full-path jsonb containment and returns recipes with that catalog ingredient across multiple groups (covered with multi-group fixtures in `ingredient-catalog-06`).
- [ ] Selecting two tags returns only recipes with both.
- [ ] Typing "Italian" suggests an existing "italian" instead of creating a duplicate.
- [ ] A new account starts with the English default categories.
- [ ] Home matches P2 for POC elements; RediscoverStrip and FinishTheseCard render only when the `cookLog` feature flag is enabled (off until M6). Drafts chip and AppNav Drafts item stay in sync via `/?status=draft`.

## Test plan
Vitest unit tests for tag normalisation and pure filter/search-text helpers; Vitest database integration tests (`npm run test:db`, required in CI from `foundation-03`) for RLS, trigger-maintained `search_text` with `unaccent` + `simple` Romanian fixtures, GIN containment queries and default category seeding; component tests for category management and filter chips. Not tested: search ranking quality.

## Risks and open questions
- Romanian text stemming: resolved by using `unaccent` + `simple` (accent-folded exact/prefix lexemes without language-specific stemming); full-text config verified with real Romanian fixtures in `organising-and-search-06`.
- Deleting an in-use category: resolved — deletion is blocked until recipes are reassigned or cleared (`organising-and-search-08`).

## Size and slicing
9 tickets. Each is one PR targeting under 300 lines of handwritten runtime code and never over 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded); smoke tests written red-first with Vitest, with exhaustive edge cases in adjacent follow-up test tickets where listed.

- organising-and-search-01: Categories table and English defaults at sign-up
- organising-and-search-02: Category management UI
- organising-and-search-08: Assign recipe category and block deleting categories in use
- organising-and-search-03: Tag normalization and suggestions (domain)
- organising-and-search-04: Tags UI: add, suggest, assign
- organising-and-search-05: Home: table of contents by category
- organising-and-search-06: Search by title, ingredient, tag and note
- organising-and-search-09: Organise Tags tab: list with counts, rename and remove across recipes
- organising-and-search-07: Tag filters
