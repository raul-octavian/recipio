# save_draft for an existing recipe, with the unused-image list

Spec: ../specs/drafts-and-saving.md
Depends on: drafts-and-saving-03

## Outcome
The SQL function `save_draft_edit` - a distinct name, deliberately not an overload of `save_draft` - promotes an edit draft into an existing saved recipe in one transaction, honours the expected version, and returns the images the old body used that the new body no longer references.

## First test (write it red first)
In a Vitest database test, saving an edit keeps the recipe id, changes the title, raises the version by one and returns the unused image list.

## Acceptance criteria
- [ ] Migration `supabase/migrations/*_save_draft_edit.sql` defines `save_draft_edit(p_recipe_id uuid, p_content jsonb, p_expected_version integer)`; the separate function name keeps the two promotion paths unambiguous, with no overloading of `save_draft`
- [ ] The function is `SECURITY INVOKER` and runs as one transaction: it validates the SavedRecipe required fields, updates the existing `recipes` row `WHERE id = p_recipe_id AND owner_id = auth.uid() AND version = p_expected_version` setting the new content and `version = version + 1`, and deletes the `recipe_drafts` row for that id on success
- [ ] A version mismatch (zero rows updated) raises a clear conflict error and rolls back without touching the saved recipe or the draft; this is the same compare-and-swap contract that `drafts-and-saving-09` applies to every write
- [ ] Unused images are computed by the pure domain helper in `src/domain/draft/imageDiff.ts`: image ids and paths present in the OLD recipe content but absent from the NEW content form the returned list, and images referenced by the header, a section or a step are never reported as unused
- [ ] The function RETURNS that unused-image list to the caller; SQL never touches `storage.objects` - the caller deletes the files through the Storage API after the commit, with the documented orphan sweep as the fallback
- [ ] The ingredient integrity check is deliberately OUT of scope here: `ingredient-catalog-05` extends this function (and `save_draft`) in its own migration, so whoever builds that ticket knows to edit `save_draft_edit` too
- [ ] Vitest unit tests cover the image-diff helper and a Vitest database test covers the happy path plus the version-mismatch rollback; exhaustive edge cases land in the follow-up ticket `drafts-and-saving-11`

## Likely files
- supabase/migrations/*_save_draft_edit.sql
- src/domain/draft/imageDiff.ts
- src/domain/draft/imageDiff.test.ts
- tests/db/save_draft_edit.test.ts

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
