# App map: screens, routes, flows, empty states, navigation

Status: agreed. Look and feel is confirmed by mock-up ticket (design-system-and-app-shell-01); routes and flows are agreed.

## Routes
| Route | Screen |
|---|---|
| `/sign-in` | Sign in (email link, passkey) |
| `/` | Recipes: search, filters, Rediscover and Finish-these (when `cookLog` feature flag is on; off until M6), contents by category. `?status=draft` is the URL-driven drafts filter (`/?status=draft`) |
| `/recipes/:id` | The recipe, always. View, inline working-copy editing, draft, and import review are states of this one page. `?from=print` after a QR scan auto-logs a cook once per recipe per day and shows Toast with Undo (no separate confirmation banner; owner-only, non-owner or signed-out sees no private recipe and never logs); `?v=saved` shows the saved version in place when a draft also exists; `?review=1` opens import review mode on the same page |
| `/recipes/:id/print` | Print settings and preview (images on/off and multiples columns; up to two QR codes: recipe QR when `cookLog` flag is enabled, source QR only for link origins) |
| `/recipes/:id/source` | Source viewer (saved original, button to live site) |
| `/add` | Choose how to add first (options filtered by feature flags in `src/app/config/features.ts`; POC shows "Type it in" only; paste, link and photo appear when enabled) |
| `/organise` | Categories and tags |
| `/organise/ingredients` | My ingredients (manage personal ingredient catalog, aliases, default unit, density, archive status) |
| `/settings` | Profile, recipe language, print multiples, passkeys, AI usage (when `aiHelp` flag is on), export, delete |

## Navigation
One 4-item `AppNav` config drives all three layouts (Recipes, Add, Drafts, Settings), so routes never drift apart. Breakpoints stay as is.
- **Active state and Drafts route:** AppNav Drafts opens `/?status=draft` and is active when the route is `/` with `?status=draft`. Recipes is active on `/` without `status=draft`; Drafts is active when `?status=draft` -- never both at once. Pending count appears only on the Drafts filter chip on Home, never as a numeric nav badge.
- **Phone (under 768 px):** bottom tab bar with the four items: Recipes, Add, Drafts, Settings (no 5th bottom tab). Home top-bar overflow menu provides links to Organise (`/organise`) and My ingredients (`/organise/ingredients`). Recipe screen has a top bar with back, search and an overflow menu (Print, Add note, Open source / Share, Delete -- editing happens inline on the page, never via a menu action).
- **Tablet (from 768 px up to but not including 1024 px):** icon rail on the left with the same four items.
- **Desktop (from 1024 px, `min-width: 1024px`):** left sidebar with the same items, plus the category tree and direct links to Organise (`/organise`) and My ingredients (`/organise/ingredients`) under Recipes. Search is always visible at the top. Shortcuts: `/` search, `n` new recipe (opens `/add`).
- **Pop-ups:** one `EditSheet` component is a bottom sheet on phones and a dialog on desktop.
- **Recipe layout (desktop and tablet landscape):** two columns: ingredients (sticky) on the left, method and notes on the right. Portions, units and Ask AI (visible only when the `aiHelp` feature flag is on) sit in a sticky toolbar. Import review (`?review=1`) is side by side with the original on desktop and uses a Draft | Original toggle on phone.
- **Tablet in landscape:** uses the desktop recipe layout (a tablet on a kitchen stand).
- **Feature-flagged UI (`src/app/config/features.ts`):** Ask AI in the sticky toolbar renders only when `aiHelp` is on. Rediscover and Finish-these on Home, and CookedButton / RatePrompt / My Notes on the recipe screen, render only when `cookLog` is on (off until M6).

## One page for recipe and draft
A draft and a recipe are the same page: same route (`/recipes/:id`), same ID, same components, same code chunk. Pure copy-on-write applies everywhere:
- **No global editing mode:** inline editing affordances and `EditSheet` editors are always available when online (and not viewing `?v=saved`). There is no separate editing mode and no edit item in the recipe overflow menu.
- **ID created on `/add`:** tapping AppNav Add (or pressing `n`) opens `/add` first. When the user chooses "Type it in" (or an enabled import option) on `/add`, a client `RecipeId` is generated and the app navigates once to `/recipes/:id`. The database saves the recipe with that same ID.
- **Local EditSheet + 2s autosave:** `EditSheet` "Save" applies values to the local working copy only. The first persisted change on a saved recipe creates its draft (copy on write). Two seconds after the last edit while online, the working copy autosaves to the server with a single status line (`"Unsaved changes"` / `"Saving..."` / `"Draft saved just now"`). There is no manual draft-save button.
- **Banner actions:** the draft banner has primary `"Save recipe"` (on a blank scaffold the `"Needs: title, 1 ingredient, 1 step"` text turns into `"Save recipe"` once title, 1 ingredient and 1 step are all present) and secondary `"Discard draft"`. `"Save recipe"` never navigates or remounts the page. If a server version conflict happens during autosave, autosave pauses and offers an explicit choice (`"Load latest"` or `"Overwrite with my version"`), never silently overwriting.
- **Saved | Draft toggle:** when both a saved version and a draft exist, the banner has a Saved | Draft toggle that updates `?v=saved` to swap displayed data in place on the same screen. Viewing `?v=saved` is read-only while toggled.
- **URL-driven Drafts filter:** AppNav Drafts opens `/?status=draft` on Home. Brand-new drafts appear only in the Drafts filter (never in the default list or search). Saved recipes with a pending edit draft stay in the normal Home list with a `"Draft pending"` badge and open their working copy at `/recipes/:id`.

## Flows
1. **Type a recipe in:** Add (or `n`) -> `/add` -> Type it in -> client `RecipeId` created -> navigates once to `/recipes/:id` -> fill title, ingredients, steps -> banner shows what is still needed -> Save recipe (stays on the same URL, no remount).
2. **Import (early release, gated by `importText`, `importLink`, `importPhoto` flags):** `/add` -> Paste text, From a link, or From a photo -> client `RecipeId` created and draft opened in review mode at `/recipes/:id?review=1` (side-by-side with original on desktop, Draft | Original toggle on phone; unknown ingredients can be created or linked inline via `ingredient-catalog-08`) -> fix by section -> Save recipe (clears `?review=1` in place without remounting).
3. **Cook (gated by `cookLog` feature flag, off until M6):** Recipes -> recipe -> set portions and units -> read Before-you-start -> cook -> "I cooked this" with an optional score. Scanning a printed recipe QR (`/recipes/:id?from=print`) as the signed-in owner auto-logs one cook per recipe per day and shows Toast with Undo (no separate confirmation banner; non-owner or signed-out sees no private recipe and never logs).
4. **Print:** recipe menu -> Print -> choose images on or off (OFF hides all images; ON shows `print: true` non-original images) and multiples columns (default 1, 1.5, 2, 3, up to 4) -> browser print or Save as PDF.
5. **Ask AI (early release, gated by `aiHelp` feature flag):** tap Ask AI on a section -> instruction -> before and after list -> accept into draft working copy (never writes directly to the saved recipe).

## The blank recipe (new draft)
The blank recipe is the real recipe screen with empty blocks, not a long form. Each empty block has one inline action. Optional parts are chips so they take no space.
```
+------------------------------+
| <  New recipe       [Draft]  |   draft banner: "Needs: title, 1 ingredient, 1 step"
|                              |   (turns into "Save recipe" when all three are met)
|  [ + Add a photo ]           |
|  Recipe name _______________ |   focused on open
|  (+ Servings) (+ Time) (+ Oven) (+ Category) (+ Tags)
|                              |
|  INGREDIENTS                 |
|   Dry    [ 200 g flour    + ]|   quick-add line: type "200 g flour", Enter
|   Wet    [ add ingredient + ]|   two default groups, empty
|   + Add group                |
|                              |
|  METHOD                      |
|   Section: Method            |   one untitled section is created for you
|    [ Add step           + ]  |
|   + Add section              |
|                              |
|  + Add a note                |
+------------------------------+
```
Rules: nothing is hidden behind a menu; required parts are always visible; tapping a chip opens an `EditSheet`; a recipe with one untitled section looks like a simple method list.

## Adding and arranging parts
- **Ingredient:** a quick-add line parses "200 g flour" into numeric amount, unit and name (plain code, no AI; fractions such as `1/2` and `1 1/2` convert to numbers immediately; exact normalized match auto-links catalog `ingredientId`, unmatched rows show inline Link or create). Details (amount/unit, name, optional note `{text, important, doAhead}`, do ahead, does not scale, group) open in an `EditSheet`. When an ingredient has `note.text`, render that note text inline after the ingredient name (highlighted when `note.important` is true).
- **Group:** "+ Add group" asks for a name (Dry and Wet exist by default).
- **Section:** "+ Add section" adds a titled section with the title focused. A section has text, optional body note, optional header images, steps, and a "Uses ingredients" tick-list of existing recipe ingredient instances (instance IDs from any group, stored in JSON as strings and typed in TypeScript as `IngredientInstanceId[]`; UI shows names only).
- **Step:** type and press Enter for the next step. Each step carries a client-generated `id`, an image button and a note button.
- **Reorder:** move up and move down in each item's menu (and drag on desktop). No free-form dragging of images.
- **Notes:** one optional body `note: {text, important, doAhead}` field on the recipe root, each section, each step and each ingredient ("+ note" where absent). Notes with `important: true` are highlighted. On an ingredient, `note.text` renders inline after the name. Both `note.doAhead` and an ingredient row's `doAhead` flag feed Before-you-start, deduplicated per item so an ingredient with both flags appears once. Private post-cooking review notes (`personal_notes`) are separate, gated by `cookLog`, never printed, and never part of the recipe body.

## Other empty and system states
- **First run:** "Add your first recipe" with the available ways as large buttons, filtered by feature flags from `src/app/config/features.ts` (POC shows "Type it in" only). Ways not enabled by feature flags are hidden, never shown disabled.
- **Home with no results:** search says what was searched and offers to clear filters.
- **Drafts empty:** "Nothing waiting".
- **Untouched client-only `/recipes/:id` reload:** if a local recovery backup exists for that ID, restore it; otherwise show a calm "This new recipe wasn't started" message with a "Start a new recipe" button (`-> /add`) and "Back to Recipes".
- **Offline:** strictly read-only; Offline badge in the top bar, editing controls disabled with reason `"Editing needs a connection"`, uncached recipes show `"Not available offline"`.
- **Error:** calm full-screen message with Reload, no technical detail.
