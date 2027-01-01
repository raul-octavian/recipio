# Save-time integrity check for ingredient IDs

Spec: ../specs/ingredient-catalog.md
Depends on: drafts-and-saving-03, drafts-and-saving-04, ingredient-catalog-01

## Outcome
A recipe cannot be saved with a catalog ingredientId that does not exist or is not the owner's, on both promotion functions, while unlinked rows save fine.

## First test (write it red first)
Saving a draft that references another user's catalog ingredientId fails, changes nothing and leaves the draft in place.

## Acceptance criteria
- [ ] BOTH SQL promotion functions, save_draft (new recipe) and save_draft_edit (existing recipe), are extended in one migration to validate that every body ingredient ingredientId that is present exists in ingredients and belongs to auth.uid() / the recipe owner
- [ ] Rows with NO ingredientId (unlinked, name-only rows) PASS the integrity check and are allowed at Save
- [ ] Catalog ingredientIds that are ALREADY referenced but archived are allowed to re-save: the check is existence and ownership, NOT archived_at is null; new links come from the non-archived picker
- [ ] Rejection raises a clear error naming the invalid or foreign ingredientId so the UI can show a calm message
- [ ] A Vitest database test proves full rollback on BOTH RPCs (save_draft and save_draft_edit): no partial write and the draft row is retained after failure
- [ ] Exhaustive draft and save edge cases are covered in drafts-and-saving-11 where listed

## Likely files
- supabase/migrations/*_save_check_ingredients.sql
- tests/db/save_ingredients.test.ts

## Estimate
About 160 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
