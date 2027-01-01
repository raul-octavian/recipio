# Organise Tags tab: list with counts, rename and remove across recipes

Spec: ../specs/organising-and-search.md
Depends on: organising-and-search-02, organising-and-search-04, organising-and-search-06

## Outcome
The Tags tab of the `/organise` page (P8) lists every tag used on saved recipes with its usage count and lets the user add, rename or remove tags safely. Tags live on recipe bodies (`tags` array), so bulk rename and bulk remove go through transactional owner-scoped SQL functions rather than a separate tags table or a loop of uncoordinated client writes.

## First test (write it red first)
In a Vitest database integration test, renaming tag "italian" to "italian cuisine" updates the tags array on all of the owner's matching recipes (and not another user's), deduplicates against a tag already present, and returns the number of recipes updated.

## Acceptance criteria
- [ ] This ticket adds the P8 Tabs control "Categories | Tags" into the `/organise` page (`OrganisePage` from `organising-and-search-02`, edited sequentially after `-02`): Categories tab renders the existing CategoryTree view from `-02` and Tags tab renders this ticket's TagsPanel (Tabs header and active-tab state owned here so there is no competing tab implementation); switching tabs via accessible tab roles keeps keyboard navigation working and preserves the URL tab param `?tab=tags` (default categories omits the param or uses `?tab=categories` — specify one canonical param value `categories|tags` and read initial state from it).
- [ ] TagsPanel lists distinct tags from the current user's SAVED recipes only (never draft-only tags), sorted alphabetically by normalised tag, with a 44-high row per P8 showing the tag name, muted recipe count `sm text-ink-muted` computed accurately from how many saved recipes carry it, and `Pencil` (rename) and `Trash2` (remove) icon buttons with accessible labels including the tag name, plus an action Chip "Add tag" from the design system.
- [ ] SQL function `rename_tag(p_old text, p_new text)` (owner-scoped, SECURITY INVOKER using RLS on `recipes`, hardened against null/empty new name) normalises `p_new` using the same tag normalisation rule as `organising-and-search-03` (case/trim/spaces), rejects renaming into an empty normalised tag with a clear message, and in ONE transaction replaces `p_old` with the normalised new tag in every owned saved recipe that contains it, deduplicating `tags` array values when the new tag is already on the same recipe; returns integer count of recipes changed.
- [ ] SQL function `remove_tag_from_all(p_tag text)` (owner-scoped, SECURITY INVOKER under RLS) removes `p_tag` from the `tags` array of all owned saved recipes without deleting or modifying any other body field (title, ingredientGroups, sections, `uses` IDs and `version` semantics preserved; recipes never deleted) and returns count of recipes changed; UI calls it ONLY after a ConfirmDialog stating how many recipes lose the tag ("This removes the tag from N recipes. Recipes themselves are not deleted.") — Cancel makes zero RPC calls.
- [ ] The "Add tag" chip opens a small EditSheet with a tag-name input (reusing tag normalisation/suggestion from `organising-and-search-03`) and a checkbox list of the user's saved recipes; saving calls an owner-scoped `add_tag_to_recipes(p_tag text, p_recipe_ids uuid[])` RPC (or a shared owner bulk-tag RPC) that adds the normalised tag only to the selected recipes' `tags` arrays without duplicates and returns count updated; blank tag or zero selected recipes keeps Save disabled.
- [ ] After a tag rename or remove commits through a `content` UPDATE, the `search_text` database trigger from `organising-and-search-06` recomputes `search_text` automatically (DB test verifies updated tag text appears in the derived search column and removed tag text is gone once `organising-and-search-06` is in place — in this slice unit-test `tags` changes and assert trigger touch through migration ordering after `-06`)
- [ ] Tag rows and counts refresh from query invalidation after add/rename/remove succeeds; failure shows a calm inline message and leaves list unchanged; when the user has no tags yet, TagsPanel shows a calm empty message and the working "Add tag" action. Offline the rename/remove/add controls are disabled with reason "Editing needs a connection".

## Likely files
- supabase/migrations/*_tag_bulk_rpcs.sql
- src/app/organise/TagsPanel.tsx
- src/app/organise/TagFormSheet.tsx
- src/app/organise/TagsPanel.test.tsx
- tests/db/tag_bulk_rpcs.test.ts

## Estimate
About 240 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
