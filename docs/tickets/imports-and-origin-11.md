# Photo import: store original and read it (Edge Function)

Spec: ../specs/imports-and-origin.md
Depends on: imports-and-origin-02, imports-and-origin-05, ai-help-01, ai-help-07, ai-help-08, observability-and-deployment-04, images-02

## Outcome
Build the authenticated `import-image` Edge Function for 1 to 5 ordered private notebook photos. The request uses `originImagePaths`, while the saved canonical image origin uses `storagePaths: originImagePaths`, so the request and persisted layers have explicit, tested names.

## First test (write it red first)
With injected Storage, model and counter fakes, two owned page paths produce one draft whose `origin.storagePaths` preserves the request order; if user A supplies user B's path, the handler returns 403 before Storage download, model invocation or counter increment.

## Acceptance criteria
- [ ] Wire `supabase/functions/import-image/index.ts` to a handler factory with injected model, user-scoped Supabase, Storage, counter and translation dependencies, allowing deterministic Vitest tests without live vision calls.
- [ ] Validate strict request Zod `{ recipeId: uuid, originImagePaths: string[] }` with a minimum of 1 and maximum of 5 ordered private Storage paths. This exact request field is shared with the photo upload screen in `imports-and-origin-14`.
- [ ] Verify the JWT through `auth.getUser()`. EVERY path must start with the verified `<auth.uid()>/origins/` folder and contain no `..` traversal, leading slash or backslash. Any path outside the caller's origin folder is rejected with 403 before touching Storage or the model; the negative test asserts that neither model nor counter was called.
- [ ] Download each original from the private bucket using the caller's user-scoped Storage client under RLS and prepare the ordered images as base64/blob vision inputs. The bucket remains the private `recipe-images` bucket from `images-02`.
- [ ] Use the `AI_PROVIDER_API_KEY` and `AI_MODEL_ID` configuration recorded by `ai-help-08` and the ONE strict extraction schema from `imports-and-origin-05`. Reuse `mapExtractionToDraft` rather than creating a second photo-specific extraction schema.
- [ ] The vision prompt reads only handwritten or printed recipe text across all supplied pages in page order into ONE coherent recipe. It copies numbers and units literally into `amountText`/`unitText`, never invents missing lines, leaves illegible fields null/omitted and combines multi-page instructions without duplicating ingredients or repeating steps.
- [ ] Increment the `ai-help-01` counter BEFORE the model call once for the whole ordered page batch. Invalid JSON/schema permits at most ONE repair attempt, which increments the counter first as well. Mocked tests prove the one-attempt and two-attempt counts.
- [ ] Pure domain mapping tests run against 3 realistic recorded page-output fixtures. Commit only anonymised recipe-text JSON representing those outputs; no personal notebook photo or private family recipe text is committed.
- [ ] On valid output, explicitly map request `originImagePaths` to the canonical origin `{ type: 'image', storagePaths: originImagePaths }` from `imports-and-origin-02`, preserving page order. Translate through `supabase/functions/_shared/translate.ts` from `ai-help-07` when the profile language differs, then insert ONE `recipe_drafts` row under RLS with server-derived owner and version 1. Return `{ recipeId }`; an existing draft ID returns 409 without overwriting.
- [ ] On ANY Storage read, model, validation or pre-persistence failure, create NO draft and best-effort call Storage `.remove(originImagePaths)` with only the exact validated caller-owned paths from this request. The failure test asserts that draft insert was never called and that the mock Storage cleanup received the path list.
- [ ] Use the shared `observability-and-deployment-04` error wrapper and explicitly test that error reports contain neither recipe text nor image bytes. Shared schema, mapper and translation helpers keep this function focused on vision payload and Storage/save orchestration.

## Likely files
- supabase/functions/import-image/index.ts
- supabase/functions/import-image/handler.ts
- tests/functions/import-image.test.ts
- src/domain/import/image.ts (path/origin helpers only)
- src/domain/import/image.test.ts
- tests/fixtures/import/photo-pages/*.json
- src/domain/import/mapExtraction.test.ts (photo fixture cases)

## Estimate
About 290 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
