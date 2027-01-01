# test: exhaustive save_draft, discard_draft and CAS rollback edge cases

Spec: ../specs/drafts-and-saving.md
Depends on: drafts-and-saving-03, drafts-and-saving-04, drafts-and-saving-05, drafts-and-saving-09, ingredient-catalog-05

## Outcome
A test-only PR that adds exhaustive Vitest database integration tests on top of the smoke and happy-path cases shipped in `drafts-and-saving-03`, `drafts-and-saving-04`, `drafts-and-saving-05`, `drafts-and-saving-09` and `ingredient-catalog-05`. It adds no runtime code, so the runtime line count is about 0.

## First test (write it red first)
The first case written is the rollback matrix: a promotion that fails at the required-field check, the ingredient integrity check or the version mismatch leaves the original recipe content, its version and the draft row byte-identical.

## Acceptance criteria
- [ ] Invalid SavedRecipe input is rejected on BOTH promotion functions: a body missing the title, missing every ingredient, or missing every step fails with a clear error naming the missing field, through `save_draft` (new recipe) and through `save_draft_edit` (existing recipe)
- [ ] Full rollback is proven at every failure point: a promotion failing on a required field, on the ingredient integrity check or on the version mismatch leaves the original recipe content, its `version` and the `recipe_drafts` row byte-identical (compare values before and after in the test)
- [ ] The unused-image list is exact: images referenced by the new body's header, sections or steps are never reported, while images present only in the old body are reported
- [ ] `discard_draft` edge cases: discarding a brand-new draft (no saved recipe) removes the draft and reports its exclusive images; discarding an edit draft leaves the saved recipe content and version untouched and never reports images still used by the saved recipe
- [ ] Compare-and-swap under concurrency: two writes that carry the same expected version produce exactly one success and one conflict, and the losing write changes nothing
- [ ] Ingredient integrity on BOTH RPCs, as shared cross-path cases complementing the dedicated tests in `ingredient-catalog-05` without duplicating that file: unlinked rows with no `ingredientId` are allowed alongside valid linked ones, while a foreign (another owner's) `ingredientId` and a non-existent `ingredientId` are rejected on `save_draft` and on `save_draft_edit`
- [ ] A combined rollback matrix exercises CAS plus ingredient integrity plus unused-image reporting in one transaction: every failing combination writes nothing and returns a clear error
- [ ] A stale local recovery backup never overwrites a newer server draft, covered by a Vitest unit test against the pure staleness helper in `src/domain/draft/backup.ts`
- [ ] Only test files are added; if a case exposes a real defect in the SQL functions, the smallest fix is made in the same PR and noted in the PR description

## Likely files
- tests/db/save_draft.edge.test.ts
- tests/db/draft_cas.edge.test.ts

## Estimate
About 0 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
