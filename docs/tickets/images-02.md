# Upload to a private bucket

Spec: ../specs/images.md
Depends on: images-01, foundation-03

## Outcome
A shrunk photo is uploaded into a private Supabase Storage bucket, in the signed-in user's own folder only, and the recipe body stores only the storage path plus role, print and placement metadata. One user can never read, list, overwrite or delete another user's files.

## First test (write it red first)
In a Vitest database test with two signed-in clients, user B cannot read, list, overwrite or delete the file user A uploaded (red before the Storage policies exist).

## Acceptance criteria
- [ ] Migration `supabase/migrations/*_storage.sql` creates the private bucket `recipe-images` (`public = false`, with a file-size limit) and Storage RLS policies on `storage.objects` allowing select, insert, update and delete only when `bucket_id = 'recipe-images'` AND the first path folder equals `auth.uid()::text`, i.e. the path shape `bucket/<auth.uid()>/...`.
- [ ] Isolation is proven for every operation: a Vitest database test with two signed-in clients asserts that user B cannot read, list, overwrite or delete user A's object, and that listing user A's folder as user B returns nothing.
- [ ] Upload helper `src/app/images/upload.ts` takes an already shrunk blob, creates the image id, stores the object under `<auth.uid()>/<recipeId>/<imageId>.<ext>` and returns `{ imageId, path }`. `imageId` is the branded `ImageId` from `src/domain/ids.ts` (ADR 0002); the plain string path is what is written into the body.
- [ ] The body image entry stores metadata only: `id` (ImageId), `path`, `role`, `print` and `placement`, using exactly the image list and placement fields defined in `recipe-model-02` (header, a section, or a step). NO public URL and NO signed URL is ever persisted in `content`.
- [ ] `src/app/images/signedUrl.ts` exposes a small `createImageUrl(path)` helper returning a short-lived signed URL (or an authenticated download) for the caller, cached per path in memory so a view does not re-sign on every render. Rendering never depends on a permanently public link.
- [ ] Deleting a file always goes through the Storage API (`storage.from('recipe-images').remove([path])`); no SQL statement ever deletes rows from `storage.objects`.
- [ ] Upload failures (network, quota, rejected policy) surface a plain, human-readable message and leave the working copy without a half-added image entry. The helper never writes to the recipe body itself; it returns the result to the caller.
- [ ] Vitest coverage: a unit test of the upload helper with an injected storage client (success and error paths) plus the two-client database test for bucket isolation.

## Likely files
- supabase/migrations/*_storage.sql
- src/app/images/upload.ts
- src/app/images/upload.test.ts
- src/app/images/signedUrl.ts
- tests/db/storage.test.ts

## Estimate
About 220 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
