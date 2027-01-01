# Cache visited recipes and the recipe list

Spec: ../specs/offline.md
Depends on: offline-01, recipe-model-02

## Outcome
Every saved recipe she has opened is readable with no connection, together with the saved recipe list. The cache holds saved versions of the signed-in user's own recipes only, is namespaced per user and is cleared on sign-out, so nothing private is left for another account on the same device.

## First test (write it red first)
After a saved recipe has been written to the cache, the loader returns it when the network call fails, and signing out empties the cache so a different user on the same device reads nothing.

## Acceptance criteria
- [ ] The cache layer lives in `src/offline/recipeCache.ts` on top of a small plain IndexedDB promise wrapper written in this repo (`src/offline/idb.ts`: open, one object store per kind, a transaction helper) - no new runtime dependency. Pure key, keep-list and eviction helpers live in `src/domain/offline/cacheKeys.ts` with no DOM or storage imports.
- [ ] Two kinds of record are stored: the saved recipe list (one record per saved recipe with `id`, `title`, the resolved category label used by the list, and an optional small thumbnail reference) and one record per visited saved recipe (`id`, full `content` body, the integer `version` column, `updatedAt`).
- [ ] SAVED versions only: a draft is never written to the offline cache, and when a recipe has a pending edit draft the cached entry still holds the saved content, so opening it offline shows the saved version.
- [ ] Privacy: every record is namespaced by the signed-in owner id (keys `<ownerId>:<recipeId>` plus an owner stamp on the database). A read made under a different owner id returns nothing, and signing out - or an owner change - clears every recipe-cache store, so user B on the same device can never read user A's cached recipes. A Vitest test with fake-indexeddb proves both the namespace miss and the sign-out clear.
- [ ] Opening a recipe online writes or updates its cache entry (including the server `version`) and refreshes its list record; the saved list is also written when Home loads it. A cache write is best effort: a failure is swallowed and logged and never fails or delays the recipe on screen.
- [ ] Small already-shrunk images referenced by a cached recipe (main, section and step images in that body, never role `original`) are cached as blobs while online, best effort and non-blocking, under a documented cap of about 20 MB in total with the oldest recipes' image blobs evicted first and the iOS quota risk noted in the spec. An image-cache failure never fails the recipe cache, and an uncached image shows its placeholder offline.
- [ ] The loader used by the recipe page and by Home tries the network first when online, falls back to the cache when the request fails or the app is known offline, and returns an explicit `not-cached` result - never a thrown error and never an empty recipe. The "not available offline" screen for that case belongs to `offline-04`.
- [ ] Nothing is cached for a recipe that has not been visited, and only rows returned by the owner-scoped saved-recipe queries are ever passed to the writer, so another user's data cannot enter the cache.
- [ ] Tests: Vitest with `fake-indexeddb` covers write, read, list read, owner mismatch, sign-out clear, cap eviction and the network-failure fallback; the pure key and eviction helpers are tested in the Vitest node environment. Scaling and unit switching on a cached recipe keep working offline because they are pure domain functions - asserted in `offline-04`.

## Likely files
- src/offline/idb.ts
- src/offline/recipeCache.ts
- src/offline/imageCache.ts
- src/offline/recipeCache.test.ts
- src/domain/offline/cacheKeys.ts
- src/domain/offline/cacheKeys.test.ts

## Estimate
About 250 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
