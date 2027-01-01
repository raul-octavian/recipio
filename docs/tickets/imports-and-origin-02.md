# Origin record saved with the recipe

Spec: ../specs/imports-and-origin.md
Depends on: imports-and-origin-01, drafts-and-saving-03, images-02

## Outcome
Give every draft and saved recipe one explicit, typed origin union, preserve it unchanged through Save, and keep original notebook photos in the existing private owner-scoped Storage pattern. The source viewer, import review and every import function read the same canonical fields.

## First test (write it red first)
In a Vitest database test, `save_draft` promotes a complete draft and the saved recipe retains the exact `{ type: 'text', text: 'Original recipe text' }` origin; a second signed-in user cannot download the referenced private origin image.

## Acceptance criteria
- [ ] `src/domain/import/origin.ts` defines the origin portion of the body schema from `recipe-model-02` as ONE discriminated union keyed by `origin.type`, not a loose collection of optional references.
- [ ] Canonical manual origin: `{ type: 'manual' }`. It has no original text, URL or Storage path and requires no source file.
- [ ] Canonical paste/text origin: `{ type: 'text', text: originalPastedText }`. The text field is the complete original pasted text and is never replaced by extracted or translated recipe content.
- [ ] Canonical link origin: `{ type: 'url', sourceUrl, extractedText }`. `sourceUrl` is the original page URL and `extractedText` is the saved readable extracted recipe summary; the whole third-party page HTML is not stored in this field.
- [ ] Canonical photo origin: `{ type: 'image', storagePaths: string[], fileNames?: string[] }`. `storagePaths` contains 1 to 5 ordered private Storage object paths; optional `fileNames` supplies matching display names. Neither field contains a public URL or a signed URL.
- [ ] For imported variants only, optional `translatedFrom`, `translatedTo` and `checked` metadata may accompany the source fields for `ai-help-07` translation review. These additive fields never rename or replace the canonical source fields above, and recipe `language` remains the body field defined by `recipe-model-02`.
- [ ] `recipe_drafts.content` and `recipes.content` carry this same union. `save_draft` promotes the origin object unchanged, including pasted text, source URL, extracted text and the order of `storagePaths`; the existing-recipe promotion path likewise passes saved body origin content through unchanged. A local-Supabase integration test reads the saved row and compares the complete origin object.
- [ ] A database integration test proves that Discard of an edit draft leaves the saved recipe's origin and its original Storage files intact. Discarding a brand-new draft follows the existing draft-owned-file cleanup rules without deleting a saved original.
- [ ] Photo originals are stored under `<owner_id>/origins/<recipeId>/...` in the existing private `recipe-images` bucket and Storage RLS pattern from `images-02`. The origin metadata stores the path, never a public link. A two-client Vitest database/Storage test proves that the owner can download an origin image and another user cannot read or download it; the bucket remains private.
- [ ] Invalid union shapes fail Zod validation, including a text origin without text, a URL origin without `sourceUrl` and an image origin with zero or more than five `storagePaths`.

## Likely files
- src/domain/import/origin.ts
- src/domain/import/origin.test.ts
- src/domain/recipe/schema.ts (origin union wiring)
- tests/db/origin-persistence.test.ts
- tests/db/origin-storage.test.ts

## Estimate
About 190 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
