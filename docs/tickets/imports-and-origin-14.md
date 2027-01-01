# Photo import capture and upload screen

Spec: ../specs/imports-and-origin.md
Depends on: imports-and-origin-11, imports-and-origin-13, imports-and-origin-12, images-01

## Outcome
Build the flag-gated photo capture/library screen for 1 to 5 ordered notebook pages, upload them into the private origin path, invoke `import-image` and hand the new draft to shared review mode. Failed attempts keep the previews and remove only their own uploaded files.

## First test (write it red first)
With `importPhoto: true`, selecting two valid images and submitting invokes the mocked upload and `import-image` clients and navigates to `/recipes/<recipeId>?review=1`; with the flag false, the `From a photo` card is absent from the DOM.

## Acceptance criteria
- [ ] Register `From a photo` in the `importMethods` registry from `imports-and-origin-13` with `id: 'photo'` and `flagKey: 'importPhoto'`. It is visible on `/add` and first-run only when `importPhoto` in `src/app/config/features.ts` is true, defaulting to false until photo import has been verified. When off it is absent, never disabled; component tests prove both states.
- [ ] `PhotoImport` lives at `/add?method=photo`. Provide separate `Take a photo` and `Choose photos` buttons so camera capture is not forced when selecting from a library: the first uses `accept="image/*"` and `capture="environment"`, while the second uses `accept="image/*"` and `multiple` without a capture attribute.
- [ ] Accept 1 to 5 valid notebook page images. Show ordered local thumbnails numbered 1..N and a remove control for each before Submit. Block Submit until at least one valid image is selected. Adding a sixth image leaves the existing five unchanged and shows `Up to 5 pages per recipe`.
- [ ] On submit, generate a client `RecipeId` with `newRecipeId()`. Shrink every selected image in the browser for handwriting legibility through the ONE existing `shrinkImage` API from `images-01`, called with `{ maxBytes: 400_000, maxDimension: 2000 }`, meaning a 400 KB budget and 2000 px long edge. Extend that helper's optional budget overrides if needed rather than writing a second canvas encoder.
- [ ] Upload each resulting JPEG to the private `recipe-images` bucket at `<owner_id>/origins/<recipeId>/<index>-<uuid>.jpg` using the signed-in session owner folder, never a user-supplied path. The 1-based page index preserves the displayed order.
- [ ] Show `Uploading page X of N` during uploads and then `Reading recipe...` while the Edge Function runs. Disable duplicate submit. Cancel stops further work and uses a cancellation token to ignore a late function response so it cannot navigate unexpectedly.
- [ ] Invoke `import-image` with the exact request body `{ recipeId, originImagePaths }`, where `originImagePaths` is the ordered string array of 1 to 5 uploaded private Storage paths. The function maps this request field to saved `origin.storagePaths` as explicitly specified in `imports-and-origin-11`.
- [ ] On success, navigate exactly to `/recipes/<recipeId>?review=1`. The shared review mode from `imports-and-origin-12` then shows the original photo pages beside the draft on desktop or behind the Draft | Original toggle on phone.
- [ ] On an upload or Edge Function failure, stay on `PhotoImport`, keep the local selected previews and their object URLs valid, and show a calm retryable error. Track every path uploaded in THIS attempt and best-effort call Storage `.remove(uploadedPaths)` on failure; a test where upload 1 succeeds and the function fails asserts that cleanup receives exactly the uploaded path list.
- [ ] Revoke every `URL.createObjectURL` preview with `URL.revokeObjectURL` when an image is removed/replaced and on component unmount, using explicit effect cleanup. User-facing strings live in `src/strings/en.ts`.

## Likely files
- src/app/import/PhotoImport.tsx
- src/app/import/PhotoImport.test.tsx
- src/app/import/importMethods.ts (append photo entry)
- src/app/images/shrink.ts (optional budget overrides if not already supported)
- src/strings/en.ts

## Estimate
About 240 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
