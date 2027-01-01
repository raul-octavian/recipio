# Leave warning and local recovery backup

Spec: ../specs/drafts-and-saving.md
Depends on: drafts-and-saving-06, drafts-and-saving-09

## Outcome
Unsynced edits survive a crash or an accidental close: a small browser recovery backup holds them until the server confirms the draft write, and leaving before that confirmation asks first.

## First test (write it red first)
In a Vitest component test, closing or navigating away while a change has not yet been confirmed by the server draft triggers the leave confirmation; after a confirmed draft write it asks nothing.

## Acceptance criteria
- [ ] Browser storage I/O (IndexedDB, or localStorage as the simpler choice) lives in `src/app/draft/backup.ts`; the pure serialization, diff and staleness helpers live in `src/domain/draft/backup.ts` with no DOM, storage or Supabase imports (domain purity)
- [ ] The backup record holds exactly `{ recipeId, baseServerVersion, savedAt, content }`; it exists ONLY to protect unsynced edits in the up-to-two-second window before autosave writes the server draft, and to preserve local work during the "Load latest" conflict flow from `drafts-and-saving-09`. Editing while offline stays disabled per `offline-04`, so there is no offline edit queue here
- [ ] The backup is cleared on EVERY confirmed server draft write, including a successful autosave write, so a stale backup never survives over a newer server draft; it is also cleared after "Save recipe" and after "Discard draft"
- [ ] On reopen the backup is restored ONLY if no newer server draft exists: the backup's `baseServerVersion` is compared against the current server draft version, and a stale backup never overwrites a newer server draft
- [ ] When the backup is newer than the server draft, its content is restored into the working copy and the normal autosave path is triggered
- [ ] Closing the tab or navigating away with changes that have not yet reached the server draft shows a leave confirmation (`beforeunload` plus a router navigation block); once the server draft has confirmed the write, leaving asks nothing
- [ ] Vitest unit tests cover the pure helpers (serialize, restore, staleness comparison) and component tests cover the leave warning and the clear-on-confirmed-write behaviour

## Likely files
- src/domain/draft/backup.ts
- src/domain/draft/backup.test.ts
- src/app/draft/backup.ts
- src/app/draft/LeaveGuard.tsx
- src/app/draft/LeaveGuard.test.tsx

## Estimate
About 220 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
