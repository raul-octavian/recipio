# Tag filters

Spec: ../specs/organising-and-search.md
Depends on: organising-and-search-03, organising-and-search-06

## Outcome
Home has multi-select tag filter chips backed by URL search params. Every selected tag must match, and clearing filters resets the search and tag state consistently with the no-results view.

## First test (write it red first)
Selecting `italian` and `no-bake` updates the URL to `?tag=italian&tag=no-bake` and returns only saved recipes containing both tags.

## Acceptance criteria
- [ ] Available tag chips are the normalised tags actually present on the user's saved recipes, with usage counts supplied by the same saved-list selector as recipe tag suggestions. Draft-only tags and unused example tags are not offered as active filters.
- [ ] Chips are multi-select and accessible as toggles. Selection uses pure conjunction logic: a recipe matches only when it has every selected normalised tag; selecting two tags never returns a recipe with just one.
- [ ] The pure helper in src/domain/organising/tags.ts canonicalises both stored and selected tag arrays, ignores blank or duplicate selections, does not mutate inputs, and returns a clear match result for any number of selected tags. Vitest table tests cover zero, one, two and unmatched tags.
- [ ] Selected tags are represented by repeatable `?tag=x&tag=y` parameters through URLSearchParams, not a comma-joined opaque string. Reload, browser back/forward and a shared URL restore the same chips and results; unrelated query parameters are preserved.
- [ ] Tag filters compose with the `?q=` text query and any picked CatalogIngredientId filter using AND semantics on the saved Home/search results. On `/?status=draft`, DraftsFilter remains responsible for draft eligibility and empty state; brand-new drafts are not added to saved-recipe search results.
- [ ] Clear filters removes `q` and every `tag` parameter, resets any picked-ingredient filter and updates the URL in one navigation. The same reset is used by the empty-results state from organising-and-search-06 and leaves the AppNav Drafts active-state rules unchanged.
- [ ] Component and URL-hook tests use mocked saved-recipe data to cover chip rendering, conjunction, URL round trips, composition with search and the no-results reset; no snapshot tests or additional tag storage table are introduced.

## Likely files
- src/domain/organising/tags.ts
- src/domain/organising/tags.test.ts
- src/app/home/TagFilters.tsx
- src/app/home/TagFilters.test.tsx
- src/app/home/useTagFilterParams.ts

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
