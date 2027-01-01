# save_draft for a new recipe (the draft ID becomes the recipe ID)

Spec: ../specs/drafts-and-saving.md
Depends on: drafts-and-saving-02

## Outcome
The SQL function `save_draft` promotes a complete draft that has no saved recipe behind it: the `recipes` row is created with the draft's own ID and `version = 1` and the caller's `recipe_drafts` row is deleted, all in one transaction with ownership enforced by RLS.

## First test (write it red first)
In a Vitest database test, saving a complete new draft creates a recipe with the same id and deletes the draft row.

## Acceptance criteria
- [ ] Migration `supabase/migrations/*_save_draft.sql` defines `save_draft(p_recipe_id uuid, p_content jsonb, p_expected_version integer)` as `SECURITY INVOKER` with an explicit owner check (raises a clear error when `auth.uid()` is null or does not own the draft), so the RLS policies apply and no privilege escalation is possible
- [ ] Inside one transaction the function validates the SavedRecipe required fields (non-empty title, at least one ingredient, at least one step) and raises a clear error listing the missing items before writing anything
- [ ] It inserts the `recipes` row with `id = p_recipe_id` - the draft's recipe ID, generated on the client, so the URL never changes - and with `version = 1`
- [ ] It deletes the caller's `recipe_drafts` row for that id
- [ ] All or nothing: if any step fails (missing required field, wrong owner, insert error) the whole transaction rolls back, leaving the draft row and the absence of a recipe row exactly as they were
- [ ] Storage files are NEVER deleted inside SQL; the function returns unused-image information where applicable (for a new recipe this is an empty list) so the caller can clean up through the Storage API after commit
- [ ] Ingredient integrity is NOT part of this ticket: `ingredient-catalog-05` later extends `save_draft` (and `save_draft_edit`) in its own migration, so this ticket takes no dependency on it
- [ ] A Vitest database test proves the happy path and one rollback path; exhaustive RPC edge cases land in the follow-up ticket `drafts-and-saving-11`

## Likely files
- supabase/migrations/*_save_draft.sql
- tests/db/save_draft_new.test.ts

## Estimate
About 180 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
