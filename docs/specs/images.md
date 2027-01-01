# Images

## Problem
Recipes need photos (the finished dish, steps, plating) and the original notebook page must be kept, but storage and layout must stay small and predictable, especially if this is sold. We solve upload, shrinking, roles, placement and printing control. In scope: client-side shrinking to a size budget, upload to Storage, roles, placement, print flags. Out of scope: image editing, free dragging, photos of other users.

## Discovery
- Files: `src/domain/images/` (budget, roles), upload helper, image components, a Storage bucket with RLS.
- Flows: add image in editor, choose role and place, set print on or off; Save and Discard clean up unused files.
- Views: editor (add, role, place, print toggle), view (inline at placement), print (main only by default).
- Data: image metadata lives inside the recipe content; files in a private bucket under the user's ID.

## Decisions
- One list of images in the body: `{id, path, role, print, placement}` — `id` is an `ImageId` (`__brand` type in TS, plain string in JSON), `path` is the private Storage object key (never a public URL; views resolve short-lived signed URLs), roles are main, step, plating, original, and placement is header, section or step. Original images never print and are never rendered inline in normal view mode (only in the source viewer or import review). Standard budgets are ~32 KB and ~64 KB main; photo-import review originals are compressed for handwriting legibility (~400 KB target, max ~2000 px long edge) via optional shrink-budget overrides and referenced from the origin original paths.
- Placement: header, a section or a step. No free dragging.
- Budget: about 32 KB per image, about 64 KB for the main image, shrunk in the browser before upload.
- A 64 KB main image prints fine at small size but looks soft as a full-page photo. Accepted.
- Cleanup of unused files after Save or Discard (see drafts spec).

## Acceptance criteria
- [ ] A 3 MB photo uploads as at most about 32 KB (64 KB for main).
- [ ] An image can be placed as a section header or beside a step and shows there.
- [ ] Print flags change what the print view includes; original images never appear.
- [ ] A user cannot read another user's image files.
- [ ] Images no longer referenced after Save are removed from Storage.

## Test plan
Unit tests for the size-budget logic (mock the encoder), RLS test for the bucket, component test for placement. Not tested: real photo quality.

## Risks and open questions
- Hitting 32 KB may need small dimensions; check on real step photos.
- Original notebook photos kept for review may need a larger budget (handwriting). Revisit in the image import ticket.

## Size and slicing
5 tickets. Each is one PR targeting under 300 lines of handwritten runtime code and never over 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded); smoke tests written red-first with Vitest, with exhaustive edge cases in adjacent follow-up test tickets where listed.

- images-01: Shrink to the size budget
- images-02: Upload to a private bucket
- images-03: Images in the view: roles and placement
- images-04: Image controls in the editor: role, placement, print flag
- images-05: Clean up unused files after Save and Discard
