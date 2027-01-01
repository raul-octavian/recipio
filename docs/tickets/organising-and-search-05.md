# Home: table of contents by category

Spec: ../specs/organising-and-search.md
Depends on: organising-and-search-01, recipe-model-03, design-system-and-app-shell-05, design-system-and-app-shell-07, design-system-and-app-shell-08

## Outcome
Home at / becomes the saved-recipe table of contents grouped by category, with P2 layout and explicit slots for search, tag filters and the later Drafts behaviour. Brand-new drafts never enter this list.

## First test (write it red first)
Given saved recipes in a parent category and one subcategory, Home shows each once under the correct category heading, while a brand-new draft with no saved recipe is absent.

## Acceptance criteria
- [ ] Home `/` renders the search input, a filter-chip row, the contents area and the feature-flagged M6 widget slots in the P2 phone/desktop composition. Desktop uses the shell's category-tree slot; phone, tablet and desktop list layout follows page card P2 in docs/design/prompts/20-pages.md.
- [ ] Saved recipes are queried from the recipes table only and grouped by resolved category, including uncategorised recipes and one level of nested category headings. Each recipe appears exactly once, under its assigned category or subcategory.
- [ ] RecipeListItem is built from its design card and shows the saved title, optional image placeholder, up to two tags and optional derived timings/total summary. Missing optional fields never render `undefined`; opening a row navigates to /recipes/:id.
- [ ] Brand-new drafts with no saved recipe are never listed. A saved recipe with a pending edit draft appears once in this normal list and is built from its saved content; a `Draft pending` badge slot is supplied for integration by drafts-and-saving-08 rather than duplicating draft-list logic.
- [ ] The search input reads/writes its query through `?q=` using URLSearchParams and emits it to the search-results slot. It remains visible at the desktop top and receives the shell's `/` shortcut.
- [ ] The Drafts chip shell navigates to `/?status=draft` and has a count/label slot, while DraftsFilter from drafts-and-saving-08 owns pending counts, draft rows and the `Nothing waiting` empty state. This ticket supplies the shared Home container and callbacks without depending on that later ticket.
- [ ] The first-run EmptyState reads `Add your first recipe`. It shows `Type it in` -> /add, and shows paste/link/photo creation buttons only when importText/importLink/importPhoto flags in src/app/config/features.ts are true; with all flags false the component test sees only Type it in.
- [ ] RediscoverStrip and FinishTheseCard are rendered only when `cookLog` is true. The flag is false in POC/M4, so the default Home test asserts both are absent and the POC composition matches P2 without them. No M6 cook-log ticket is a dependency.
- [ ] A no-results message slot can name the searched term in `No recipes match ...` and offer `Clear filters` when search or filters are active; search and tag-filter tickets own its specific behaviour. Loading skeletons and offline/read-only presentation follow P2, and shell navigation remains in the app-shell tickets.

## Likely files
- src/app/home/Home.tsx
- src/app/home/Contents.tsx
- src/app/home/RecipeListItem.tsx
- src/app/home/Contents.test.tsx

## Estimate
About 240 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
