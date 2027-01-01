# Autosave draft

Spec: ../specs/drafts-and-saving.md
Depends on: drafts-and-saving-07

## Outcome
The working copy is written to the server draft automatically, 2 seconds after the last change while online, and the status line always tells the truth about what the server has. Autosave, "Save recipe" and "Discard draft" are the only draft write triggers; there is no manual draft-save button.

## First test (write it red first)
In a Vitest component test, two changes within 2 seconds produce exactly one server draft write and the status line reads "Saving." then "Draft saved just now".

## Acceptance criteria
- [ ] The orchestration hook/module lives in `src/app/draft/autosave.ts`; the timer scheduling and debounce-timing helpers are pure and live in `src/domain/draft/autosave.ts` with no browser or Supabase imports
- [ ] 2 seconds after the last working-copy change, while the app is online and the copy is dirty, the server draft is written through the RPC or update path with the expected version, using the compare-and-swap contract from `drafts-and-saving-09`
- [ ] On the first change to a saved recipe the autosave INSERTs a `recipe_drafts` row keyed by the existing recipe id with `version = 1`; on a brand-new recipe the first actual edit creates the server draft. An untouched blank scaffold writes NO server draft
- [ ] The status line has exactly these states: "Unsaved changes" while dirty before a write starts, "Saving." while a write is in flight, and "Draft saved just now" only after the write is confirmed; "Draft saved just now" is never shown together with unsaved-changes text
- [ ] Every confirmed server write clears the local recovery backup from `drafts-and-saving-07`
- [ ] A failed server write keeps the local recovery backup and shows a calm retry status; the write is retried automatically on the next online event or the next change trigger. Editing while offline stays disabled per `offline-04`, so this ticket adds no offline editing path and no queued offline writes
- [ ] On a version conflict, autosave pauses and hands over to the conflict flow from `drafts-and-saving-09` ("Load latest" or "Overwrite with my version")
- [ ] Component tests with fake timers cover the debounce, the status sequence, the untouched-scaffold case and the failure-and-retry path

## Likely files
- src/domain/draft/autosave.ts
- src/domain/draft/autosave.test.ts
- src/app/draft/autosave.ts
- src/app/draft/autosave.test.ts

## Estimate
About 240 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
