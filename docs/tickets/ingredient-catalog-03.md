# Ingredient loader, in-memory index and device cache

Spec: ../specs/ingredient-catalog.md
Depends on: ingredient-catalog-01, ingredient-catalog-02

## Outcome
A user's non-archived ingredients load once per online session into a pure in-memory index and are also persisted to device storage, so after a reload the picker still has its catalog snapshot offline.

## First test (write it red first)
After loading, searching 'cin' returns 'cinnamon' without a network call, and after a reload the snapshot is returned from device storage before any refresh.

## Acceptance criteria
- [ ] Loads all non-archived ingredients once per online session; refreshes when online again
- [ ] Builds a pure in-memory index in src/app/ingredients/ using the normalise/match lookups from ingredient-catalog-02; prefix and contains search on name and aliases with zero network requests after the initial load; add and update keep the index current
- [ ] Persists the loaded catalog snapshot to device storage through an adapter (IndexedDB or localStorage) in src/app/ingredients/catalogCache.ts or src/offline/
- [ ] On startup or reload the snapshot is loaded from device storage before any refresh, so picker autocomplete has a device cache offline
- [ ] Offline use of the cached catalog is read-only (editing is disabled offline per app-map); the cache is replaced on the next online load
- [ ] App code lives in src/app/ingredients/ (plus src/domain/ingredients/ for pure index helpers); nothing browser-specific is imported into src/domain

## Likely files
- src/app/ingredients/index.ts
- src/app/ingredients/catalogCache.ts
- src/app/ingredients/index.test.ts

## Estimate
About 180 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
