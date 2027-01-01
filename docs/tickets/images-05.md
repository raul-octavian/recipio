# Clean up unused files after Save and Discard

Spec: ../specs/images.md
Depends on: images-02, drafts-and-saving-04, drafts-and-saving-05

## Outcome
After a successful "Save recipe" and after a confirmed "Discard draft", the client removes the Storage files the database reported as no longer used. Cleanup is best effort: a Storage failure can never undo, block or roll back a save that already succeeded.

## First test (write it red first)
With a mocked Storage client, the paths in the unused-image list returned by `save_draft_edit` are passed to `storage.from('recipe-images').remove(...)` after the save has committed.

## Acceptance criteria
- [ ] The diff and keep-set logic is NOT duplicated: this ticket imports the pure helper from `src/domain/draft/imageDiff.ts` created in `drafts-and-saving-04` and uses it to double-check the list returned by `save_draft` / `save_draft_edit` and to build the discard list from `discard_draft`.
- [ ] Orchestration lives in `src/app/images/cleanup.ts` as `cleanupAfterSave(unusedPaths, savedBody)` and `cleanupAfterDiscard(exclusivePaths, savedBody)`. Both run strictly AFTER the database commit, never inside it; SQL never touches `storage.objects`.
- [ ] Keep-set safety rule: the keep-set is every image path still referenced by the saved recipe body (header, section and step placements, every role). A path in the keep-set is NEVER passed to `remove`. A Vitest test passes a list containing one still-referenced path and asserts it is filtered out before any Storage call is made.
- [ ] Only paths inside the caller's own folder (`<auth.uid()>/...`) are ever passed to `remove`; any other path is skipped and logged (tested with a foreign path). The Storage RLS from `images-02` denies it anyway, so this is a second guard.
- [ ] A rejected or failing `remove` never rolls back or blocks an already-succeeded Save or Discard: the draft is already gone, the UI still shows the saved state, and a calm non-blocking Toast ("Some photos could not be removed") or a silent background log is used. Test: mocked Storage failure -> Save still succeeds in the UI and the draft is gone.
- [ ] Failed deletions are remembered and retried best effort on the next Save or Discard in the same session, or surfaced once calmly; nothing retries in a tight loop and nothing blocks the screen.
- [ ] Deletion always goes through the Storage API `.remove([paths])`, batched into one call per trigger, and never through SQL.
- [ ] A periodic orphan sweep for files no code path ever reported is a documented later operations task recorded in `docs/runbook.md`. This ticket adds no sweep job, no scheduled task and no extra scope.

## Likely files
- src/app/images/cleanup.ts
- src/app/images/cleanup.test.ts

## Estimate
About 160 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
