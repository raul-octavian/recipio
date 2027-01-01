# Category management UI

Spec: ../specs/organising-and-search.md
Depends on: organising-and-search-01, design-system-and-app-shell-04, design-system-and-app-shell-07, design-system-and-app-shell-08

## Outcome
The /organise route renders the Organise page and CategoryTree management UI: create, rename and move/nest categories one level, with a link to My ingredients. Assigning a recipe category and the delete-in-use flow are owned by organising-and-search-08.

## First test (write it red first)
Creating `Holiday` under `cakes & bakes` renders it as an indented child in CategoryTree, and renaming it updates the displayed label without changing its ID.

## Acceptance criteria
- [ ] The /organise route renders OrganisePage with PageHeader title `Categories and tags`, the Categories | Tags tab shell, CategoryTree in manage mode and a visible `My ingredients` link to /organise/ingredients. The Categories state of P8 in docs/design/prompts/20-pages.md is matched; tag content is supplied separately.
- [ ] CategoryTree follows its design card, showing top-level rows and optional one-level children with counts and selection; create supports both a new top-level category and a new child under a selected top-level parent.
- [ ] Rename uses an EditSheet and changes the category name everywhere it is resolved from CategoryId, without rewriting saved recipe bodies to store display labels. The ID remains unchanged.
- [ ] A parent picker can keep a category top-level or place it under an existing top-level category. Self, descendant, cross-owner and already-child parents are rejected; a category that has children cannot be nested, and depth greater than one shows a clear error without changing the tree.
- [ ] Database constraint errors are translated into calm field/form messages; Cancel and Escape in create, rename and move forms leave the category tree unchanged.
- [ ] The route is reachable through the shell's existing phone Home overflow and desktop sidebar Organise/My ingredients links from design-system-and-app-shell-07 and design-system-and-app-shell-14; this ticket does not add a fifth phone tab or duplicate those menu implementations.
- [ ] This slice does not assign a recipe's category and does not implement category deletion or the in-use dialog. Those flows, including the recipe Category chip integration, belong to organising-and-search-08.
- [ ] When offline, create, rename and nest controls are disabled with `Editing needs a connection`, tested with an online=false component mock.

## Likely files
- src/app/organise/OrganisePage.tsx
- src/app/organise/CategoryManager.tsx
- src/app/organise/CategoryManager.test.tsx
- src/app/organise/CategoryTree.test.tsx

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
