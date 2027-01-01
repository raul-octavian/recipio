# Drafts and saving

## Problem
Imports and AI changes must never write straight into a saved recipe, because they can be wrong. She needs to review a result, edit it, and only then make it real, without losing work if she leaves midway. We solve safe staging and a reliable Save. In scope: the draft record, Save and Discard, autosave, concurrency (compare-and-swap), the Drafts filter, crash protection for unsynced edits. Out of scope: version history (only one saved version plus at most one draft), the import modules themselves, offline editing.

## Discovery
- Files: `supabase/migrations` (tables, `save_draft`, `save_draft_edit`, `discard_draft`, version checks), `src/domain/draft/` (pure validation, image-diff, debounce-timing helpers), `src/app/recipe/` (draft banner, autosave orchestration, leave guard, browser backup I/O), `src/app/home/` (Drafts filter).
- Flows: import or first edit creates a draft (copy-on-write); she reviews and edits sections inline and in EditSheets; autosave keeps it on the server; Save recipe promotes it; Discard removes it; leaving with unsynced changes asks first.
- Views: the one recipe screen `/recipes/:id` (draft marking, status line, Save recipe and Discard draft, Saved | Draft toggle), the home list with the Drafts filter `/?status=draft`, leave-confirmation dialog, conflict banner.
- Data: `recipes` (strict, real `version` column, derived `search_text`) and `recipe_drafts` (same shape, body fields nullable, `recipe_id` as primary key, no foreign key, real `version` column). Storage objects for images.

## Decisions
- **Confirmed (development plan D3):** a draft is a separate `recipe_drafts` table in the same shape with nullable body fields, `recipe_id` as primary key with **no foreign key** to `recipes`, promoted by a transactional `save_draft` Postgres function. Reason: the saved table can enforce title, ingredient and step at database level, and drafts can have gaps.
- At most one draft per recipe (guaranteed by the primary key). A brand-new import or a brand-new typed recipe is a draft with no saved recipe behind it.
- A draft is keyed by the recipe's ID, which exists before the recipe does (generated on the client, a branded `RecipeId`). There is no draft route: draft and recipe are the same page, same components, no remount on Save (see `docs/design/app-map.md`).
- The CAS `version` is a **real integer column** on both `recipes` and `recipe_drafts` (created with the tables in `drafts-and-saving-01`), not a field inside the jsonb body. The body's `schemaVersion` is a separate, body-shape version.
- **Pure copy-on-write, one page, no "Edit mode":** `/recipes/:id` shows the working copy (the draft if one exists, else the saved recipe). Inline editing affordances and section/ingredient EditSheets are visible whenever online. Using an EditSheet's "Save" updates local working state and creates the server draft on the first persisted change. There is no global "Edit" menu action and no separate edit page mode. `?v=saved` swaps the displayed data in place via search params, with no navigation and no remount; while viewing the saved version the editing controls are hidden.
- Save recipe promotes the draft into the recipe (same ID, so the URL, favourites, links and origin keep working), returns the images the old version used and the new one does not, then deletes the draft — in one all-or-nothing database function. There are two promotion functions: `save_draft` for a new recipe and `save_draft_edit` for an existing one. Discard (`discard_draft`) deletes the draft and returns the images only it used; the saved recipe is untouched.
- **Autosave and buttons:** there is **no manual "Save draft" button**. While online, dirty draft state is written to `recipe_drafts` 2 seconds after the last edit (debounced autosave). The status line states are exactly "Unsaved changes" (only between an edit and the autosave trigger/completion — never shown together with "Draft saved just now"), "Saving…" and "Draft saved just now". The draft banner has a primary **"Save recipe"** button (enabled once the required fields are met; on a blank scaffold the "Needs: title, 1 ingredient, 1 step" status turns into "Save recipe") and a secondary **"Discard draft"** button that opens a ConfirmDialog. An EditSheet's footer button stays "Save" and applies **locally to the working copy only**.
- An untouched blank scaffold creates **no** server draft.
- **Offline is strictly read-only.** Editing controls are disabled offline with the reason "Editing needs a connection". The local browser backup is **not** offline editing: it exists only as crash/close protection for unsynced edits in the ≤ 2 second pre-autosave window, and for CAS conflict recovery. It is cleared after **every** confirmed server draft write (including every autosave), after Save recipe, and after Discard. On return, the backup is restored only if it is **newer than the server draft's version** — the version check stops a stale backup from overwriting a newer server draft.
- **Concurrency (compare-and-swap):** every update uses `UPDATE ... WHERE version = expected` plus an atomic increment, on both tables, including draft autosave. On a version mismatch the conflict is returned (never silently overwritten); autosave pauses and a non-destructive banner/dialog offers **"Load latest"** (which first preserves the current local working copy into the browser recovery backup, so nothing is silently lost) or **"Overwrite with my version"** (explicit click only — never an automatic last-write-wins).
- **Drafts list and visibility:** the Drafts filter is URL-driven at **`/?status=draft`**; the AppNav Drafts item and the Home Drafts chip both navigate to it and read it, so the active state never drifts. The pending count is shown **on the Drafts chip only** — the AppNav Drafts item carries no numeric badge. Brand-new drafts (no saved recipe behind them) never appear in the main recipe list or in search, and appear only in the Drafts filter. Saved recipes that have a pending edit draft **do** stay in the normal Home list with a "Draft pending" badge (list and search use the saved content), and also appear in the Drafts filter; opening such an item opens the working copy at `/recipes/:id`, and `?v=saved` shows the saved version. The Drafts empty state is "Nothing waiting".
- Search, print, AI and reminders read saved recipes only.
- Editing is per section or per ingredient through an EditSheet showing the current values; it is available on saved recipes too, where it creates the draft (copy-on-write).
- Storage files cannot be removed by SQL alone; cleanup runs through the Storage API after the database step.

## Acceptance criteria
- [ ] A draft with missing title, ingredients or steps can be stored but cannot be saved; the error says what is missing.
- [ ] Save on a draft with a saved recipe changes that recipe's content and keeps its ID; Save on a draft with no saved recipe creates the recipe.
- [ ] If any step of Save fails, nothing changes (recipe and draft are as before).
- [ ] Discard removes the draft and its exclusive images; the saved recipe is untouched.
- [ ] Brand-new drafts (no saved recipe) do not appear in the recipe list or in search; they appear only under `/?status=draft`.
- [ ] A saved recipe with a pending edit draft stays in the normal Home list with a "Draft pending" badge, and also appears under `/?status=draft`.
- [ ] Two edits within 2 seconds produce one server draft write, with the status line showing "Saving…" then "Draft saved just now"; there is no "Save draft" button anywhere.
- [ ] A successful server draft write (including autosave), Save recipe or Discard clears the local browser backup; a backup older than the server draft version is not restored over it.
- [ ] An untouched blank scaffold creates no server draft.
- [ ] Updating with an old version returns a conflict and leaves the data unchanged; the UI pauses autosave and offers "Load latest" (preserving the local working copy in the recovery backup) or "Overwrite with my version".
- [ ] Editing controls are disabled offline with the reason "Editing needs a connection".
- [ ] Closing the tab with unsynced edits and reopening restores them from the local backup.

## Test plan
Vitest database tests against local Supabase for `save_draft`, `save_draft_edit`, `discard_draft`, the version checks and the ingredient integrity check (success, failure rollback, RLS), required in CI from `foundation-03`. Vitest unit tests for the draft-to-saved validation, the image-diff, the debounce timing and the backup version comparison; component tests for the banner, the leave warning and the conflict banner. Smoke and happy-path cases ship with each PR; the exhaustive `save_draft` / `discard_draft` / CAS rollback edge cases land in the adjacent follow-up ticket `drafts-and-saving-11` (placed after `ingredient-catalog-05` because of its dependency). Not tested: browser-storage quota behaviour.

## Risks and open questions
- Orphaned Storage files if cleanup fails after the database step. Add a periodic orphan sweep later (noted in `docs/runbook.md`).
- Concurrent edits on two devices: **closed** — compare-and-swap on the real `version` column, with a non-destructive conflict banner ("Load latest" / "Overwrite with my version"). Stale writes are always rejected rather than silently overwriting newer data.
- Offline editing: **closed** — offline is read-only; the local backup is crash protection only.

## Size and slicing
11 tickets. Each is one PR targeting under 300 lines of handwritten runtime code and never over 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded); smoke tests written red-first with Vitest, with exhaustive edge cases in adjacent follow-up test tickets where listed.

- drafts-and-saving-01: Tables: recipes and recipe_drafts with RLS
- drafts-and-saving-02: Database rules: required fields on saved recipes and valid draft bodies
- drafts-and-saving-03: save_draft for a new recipe (the draft ID becomes the recipe ID)
- drafts-and-saving-04: save_draft for an existing recipe, with the unused-image list
- drafts-and-saving-05: discard_draft
- drafts-and-saving-09: Version check on recipe and draft updates
- drafts-and-saving-11: test: exhaustive save_draft, discard_draft and CAS rollback edge cases
- drafts-and-saving-06: Draft banner, Save recipe and Discard on the same screen
- drafts-and-saving-07: Leave warning and local recovery backup
- drafts-and-saving-10: Autosave draft
- drafts-and-saving-08: Drafts filter on the home list
