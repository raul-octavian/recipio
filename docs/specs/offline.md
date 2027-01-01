# Offline reading

## Problem
Kitchens often have weak wifi and she should still be able to read a recipe she has opened before. We solve offline reading, not offline editing. In scope: PWA shell, caching of visited recipes and the recipe list, an offline badge, refresh when back online. Out of scope: offline edits, imports or AI, background sync of edits.

## Discovery
- Files: service worker and cache layer (`src/offline/`), recipe loading code.
- Flows: open a recipe online (cached), lose connection, open it again from the cache; scaling and unit switching still work.
- Views: offline badge, "not available offline" message, cached recipe list.
- Data: device cache holding recipe content, small images and the list of titles and categories.

## Decisions
- Visited recipes are saved on the device and read from there when offline. The recipe list (titles, categories) is cached too.
- A cached recipe refreshes whenever the app is online, so it is not stale for long.
- A recipe that was never opened shows "not available offline", not a blank page.
- Editing, importing and AI need a connection.
- Exception: the cook log accepts entries offline and syncs later (append-only, no conflicts). See cook-log spec.
- Originals (notebook photos, saved PDFs) are online-only unless a later "keep offline" option is added.
- Scaling and units are pure code, so they work offline.

## Acceptance criteria
- [ ] After visiting a recipe, turning off the network and reloading still shows it.
- [ ] An unvisited recipe shows the "not available offline" message.
- [ ] The offline badge appears when the app cannot reach the server and disappears when it can.
- [ ] After an edit on another device, the cached copy updates on the next online visit.
- [ ] Editing controls are disabled offline with the clear reason "Editing needs a connection". Local draft backup never enables offline editing (it only protects unsynced edits in the brief pre-autosave window or after a crash, cleared on each confirmed server write).

## Test plan
Unit tests for the cache layer with a fake storage. One manual run in a real phone with airplane mode. Not tested: service worker upgrade edge cases beyond one happy path.

## Risks and open questions
- Storage quota on iOS Safari for installed PWAs is limited and can be cleared. Test on her actual phone.
- Roughly 20 MB for a hundred recipes with photos (estimate, not measured).

## Size and slicing
4 tickets. Each is one PR targeting under 300 lines of handwritten runtime code and never over 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded); smoke tests written red-first with Vitest, with exhaustive edge cases in adjacent follow-up test tickets where listed.

- offline-01: PWA manifest and service worker shell
- offline-02: Cache visited recipes and the recipe list
- offline-03: Refresh when online and the offline badge
- offline-04: Not-available message and editing disabled offline
