# Domain language

Use these words exactly. When a word here could be read two ways, the difference is spelled out.

## Recipe content
- **Recipe**: one portion (one batch) as the cook writes it. Always written for one portion.
- **Portion**: one batch of a recipe. Scaling means "how many portions" (1, 1.5, 2...). "Portions" is the word used in the UI control, in printing and in code comments.
- **Servings**: how many people one portion feeds. A number on the recipe, informational.
- **Ingredient group**: a named set of ingredients at the top of the recipe (dry, wet by default; the user can add more). Shape is `{ name, ingredients }`. Ingredients are never inside sections.
- **Section**: a titled part of the method, with text, optional images, an optional **note**, and references to the ingredients it uses.
- **Step**: text plus an optional image and an optional **note**, inside a section.
- **Note** (body note): an optional `note` field embedded in the recipe JSON body, on the **recipe root, a section, a step, or an ingredient**. Shape `{ text: string, important: boolean, doAhead: boolean }` (Zod defaults `important` and `doAhead` to `false`). There is no `notes` SQL table and no polymorphic foreign keys for body notes. Shown highlighted when `important`; on an ingredient, `note.text` renders inline after the ingredient name. A note marked `doAhead` feeds the Before-you-start strip.
- **Before-you-start strip**: auto-built list of oven preheat (when `preheatFirst`), ingredients flagged `doAhead` (showing `note.text`) and entities whose `note.doAhead` is true, shown near the top. Deduplicated per item, so an ingredient with both flags appears once.

## Ingredients, amounts and units
- **Catalog `ingredientId` vs instance `id`** — always distinguish the two:
  - **catalog `ingredientId`**: UUID reference to the user's own `ingredients` row (`ingredients.id`, type `CatalogIngredientId`). Optional on an ingredient row: a row may be **unlinked**.
  - **instance `id`**: unique per ingredient row inside one recipe body (type `IngredientInstanceId`). Section `uses` holds instance `id` values (`uses: string[]` in JSON, `IngredientInstanceId[]` in TypeScript) — never catalog IDs and never `{id,name}` objects.
  Never write bare "ingredient ID" where the meaning could be ambiguous.
- **Unit**: a free-text string as typed. The 12 canonical units (`g, kg, oz, lb, ml, l, tsp, tbsp, cup, fl oz, pieces, pinch`) are offered in the Select, plus custom entry. Exact and density converters act on canonical units only; custom or unknown units are never guessed and never converted.
- **Amount**: stored as `amount?: number` — a numeric JSON value, omitted when absent ("to taste"). Input and QuickAdd may accept fractions (`1/2`, `1 1/2`) and convert them to numbers at parse time. Display formats decimals only (no fraction rendering), by unit category, through the pure `formatAmount(amount, unit)` function.
- **Approximate conversion**: volume to weight (cups to grams) using the density stored on the linked catalog ingredient. Always marked approximate, with the stored amount and unit shown beside it. Without a density, or for an unlinked ingredient, no conversion is shown ("needs density").

## Identity in code
- **Branded ID**: every entity ID in TypeScript is a nominal type carrying a phantom `__brand` marker, for example `RecipeId`, `CatalogIngredientId`, `IngredientInstanceId`, `SectionId`, `StepId`, `ImageId`, `CategoryId`, `NoteId`, `OwnerId`. `__brand` never exists at runtime and is never serialized into JSONB, PostgREST rows, RPC arguments or URLs — those carry plain strings/UUIDs. See `docs/adr/0002-branded-id-types.md`.

## Categories and tags
- **Category**: exactly one per recipe, one nesting level (Cakes & bakes > Christmas). Food type. Default category names are English; the UI is English; recipes themselves can be in Romanian.
- **Tag**: any number per recipe, typed by the user. Cuisine or property (italian, no-bake). Used for filters.

## Saving and drafts
- **Saved recipe**: the strict record. Required: title, at least one ingredient, at least one step.
- **Draft** (pending recipe draft): a separate `recipe_drafts` record in the recipe shape, body fields nullable, keyed by the recipe's ID (`recipe_id` primary key, no foreign key, at most one per recipe). A brand-new recipe is a draft with no saved recipe behind it. Draft and recipe are the same page. Distinct from a body **Note** and from a **personal note / review note** — never write "draft" when you mean either of those.
- **Working copy**: what the recipe page shows and edits — the draft if one exists, otherwise the saved recipe. Editing is **pure copy-on-write**: the first persisted change to a saved recipe creates the draft; the saved recipe is never mutated in place.
- **Saved | Draft toggle**: the `?v=saved` search param. It swaps the displayed data in place, on the same route, with no remount.
- **Drafts filter**: the URL-driven home filter `/?status=draft`. The Drafts navigation item and the home Drafts chip both navigate to it and read it, so the active state never drifts.
- **Save**: promotes the draft into the recipe (same ID), removes images the old version used and the new one does not, then deletes the draft — in one transaction, with the draft's expected `version` checked (compare-and-swap).
- **Discard draft**: deletes the draft and the images only it used; the saved recipe is untouched.
- **Origin**: how a recipe got in (manual, text, image, link) plus the saved original. Only the source viewer reads it.
- **Input module**: code that turns one kind of raw input into a draft in the recipe shape. Modules are interchangeable.

## Cooking
- **Cook log**: append-only list of "I cooked this" entries (recipe, date, optional 1 to 5 score). There is no text note on a cook log entry — text lives in personal notes. The `score` may be set or changed later by the owner; the event itself is never rewritten or deleted.
- **Personal note / review note**: a private post-cooking comment on a recipe, stored in the SQL table `personal_notes` (milestone M6) — outside the recipe body, never printed, never in drafts or version history. Optional link `cook_id` to a cook log entry. Shown in a collapsible "My notes" section (on demand, latest first) and surfaced when new through the "Since you last cooked" card plus a list indicator; "Got it" sets `seen_at`.
- **Rate prompt**: the in-app question "How did it turn out?" shown a few hours after a cook. The score goes to the cook log; the optional note goes to `personal_notes`.
- **Forgotten**: not opened in a long time, or never cooked. **Abandoned**: a draft left waiting.
- **Feature flag**: a typed boolean in `src/app/config/features.ts` (`importText`, `importLink`, `importPhoto`, `aiHelp`, `cookLog`), read from Vite env vars, default `false` in the POC. Widgets and entry points that are not built yet are hidden by flags, never shown disabled.

## App shell
- **Action**: one entry in the action registry; menus, the context menu and the command palette render from it.
