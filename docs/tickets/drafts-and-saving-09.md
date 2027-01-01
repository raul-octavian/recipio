# Version check on recipe and draft updates

Spec: ../specs/drafts-and-saving.md
Depends on: drafts-and-saving-04

## Outcome
Every server write to `recipes` and `recipe_drafts` uses compare-and-swap on the real `version` column created in `drafts-and-saving-01`, so a stale device receives a typed conflict instead of silently overwriting newer work, and the UI has a defined non-destructive way to resolve it.

## First test (write it red first)
Two clients start from the same version; the first save succeeds and increments the version, and the second save with the stale expected version returns a conflict and leaves the first client's data unchanged.

## Acceptance criteria
- [ ] Compare-and-swap applies to BOTH tables through the dedicated integer `version` column created in `drafts-and-saving-01`; this ticket adds no column and does not repeat that work
- [ ] Every draft server write and every promotion checks the expected version: `UPDATE ... WHERE id / recipe_id = ... AND owner_id = auth.uid() AND version = p_expected_version`, setting `version = version + 1` atomically; zero rows updated returns a typed conflict result and writes nothing, and the promotion functions from `drafts-and-saving-03` and `drafts-and-saving-04` raise their clear conflict error
- [ ] supabase-js callers read the current `version` from the row and pass the expected version through the `src/db/` mapper layer; the version is never carried inside the jsonb body (the body's `schemaVersion` is a different, body-shape field)
- [ ] A Vitest database test proves the two-device scenario: device A and device B start at the same version, A saves and the version increases by one, B's stale update returns a conflict and never overwrites A's content
- [ ] A non-destructive conflict UI contract is defined and implemented: on a conflict, autosave pauses and `src/app/draft/useDraftConflict.ts` (backed by a small pure state helper in `src/domain/draft/` where possible) drives a `ConflictBanner` offering "Load latest" and "Overwrite with my version"
- [ ] "Load latest" FIRST copies the current local working state into the browser recovery backup from `drafts-and-saving-07` so nothing is lost, then loads the newer server version
- [ ] "Overwrite with my version" is applied only on that explicit deliberate click; a conflicting write is never applied automatically or silently
- [ ] Component tests cover both banner actions and a Vitest unit test covers the conflict state transitions
- [ ] Adjacent and exhaustive database edge tests for the CAS, promotion and rollback paths live in the follow-up ticket `drafts-and-saving-11`, placed after `ingredient-catalog-05` in the index

## Likely files
- supabase/migrations/*_version_cas.sql
- tests/db/version.test.ts
- src/app/draft/useDraftConflict.ts
- src/app/draft/ConflictBanner.tsx
- src/app/draft/ConflictBanner.test.tsx

## Estimate
About 230 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
