# discard_draft

Spec: ../specs/drafts-and-saving.md
Depends on: drafts-and-saving-04

## Outcome
The SQL function `discard_draft` removes only the caller's draft row - never the saved recipe - and the images that only the discarded draft referenced are identified so the client can delete them from Storage afterwards.

## First test (write it red first)
Discarding the draft of a saved recipe leaves the saved recipe unchanged and a subsequent read confirms the draft is gone.

## Acceptance criteria
- [ ] Migration `supabase/migrations/*_discard_draft.sql` defines `discard_draft(p_recipe_id uuid)` as `SECURITY INVOKER`; it deletes ONLY the caller's row (`WHERE recipe_id = p_recipe_id AND owner_id = auth.uid()`) and never writes to `recipes`
- [ ] Draft-exclusive images are images referenced in the discarded draft body that are NOT referenced in the saved recipe body; they are identified with the pure domain `imageDiff` helper in `src/domain/draft/imageDiff.ts` created in `drafts-and-saving-04` (the RPC may return the discarded draft body, or the caller reads it first, and the diff itself stays pure domain code)
- [ ] The client deletes those draft-exclusive files through the Storage API after the RPC succeeds; SQL never deletes files from `storage.objects`
- [ ] The saved recipe is untouched after discarding an edit draft: content and `version` are unchanged
- [ ] Images still used by the saved recipe are NOT deleted
- [ ] Discarding a brand-new draft (no saved recipe behind it) removes the draft row and its draft-exclusive uploads
- [ ] Draft absence is verified by a subsequent read of `recipe_drafts` for that recipe id
- [ ] Vitest database tests cover discarding an edit draft and discarding a brand-new draft; exhaustive edge cases land in the follow-up ticket `drafts-and-saving-11`

## Likely files
- supabase/migrations/*_discard_draft.sql
- src/domain/draft/imageDiff.ts
- tests/db/discard_draft.test.ts

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
