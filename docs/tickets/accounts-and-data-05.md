# Export image files

Spec: ../specs/accounts-and-data.md
Depends on: accounts-and-data-04, images-02

## Outcome
Alongside the JSON export, the user can download their private image files as one archive whose manifest maps each stored path to its recipe, so a full personal backup stays a single action.

## First test (write it red first)
In a Vitest test, exporting for a recipe with one image produces an archive containing that file plus a manifest entry pointing at the recipe.

## Acceptance criteria
- [ ] One concrete approach: a single `.zip` archive is generated in the browser with the small `fflate` library, containing an `images/` folder plus a `manifest.json` that maps each stored image path to the recipe id and title that use it, so the download is one clean archive
- [ ] Zip orchestration (listing, downloading, zipping, saving) lives in `src/app/settings/exportImages.ts`; any pure path-to-recipe mapping helper lives in `src/domain/export/` with its own unit test
- [ ] Files are fetched from the private bucket through `supabase.storage.download` (or short-lived signed URLs) under the signed-in user's Storage RLS policies from `images-02`; no service role and no Edge Function
- [ ] The stored files the user uploaded are included, including the original images kept in the bucket
- [ ] Only the signed-in user's own objects are listed and included; a Vitest database test with two users proves another user's files never appear in the archive
- [ ] Building the archive yields to the event loop between files and shows progress, so a large export does not freeze the page
- [ ] The control sits beside the JSON export from `accounts-and-data-04` and reuses the image manifest data produced there

## Likely files
- src/domain/export/files.ts
- src/domain/export/files.test.ts
- src/app/settings/exportImages.ts
- src/app/settings/ExportImages.tsx
- tests/db/export_images.test.ts

## Estimate
About 170 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
