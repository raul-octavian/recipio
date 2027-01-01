# Assign recipe category and block deleting categories in use

Spec: ../specs/organising-and-search.md
Depends on: organising-and-search-02

## Outcome
She can assign exactly one category to a recipe, including a one-level subcategory, and delete categories safely. In-use deletion is blocked until an explicit reassignment, with both UI and database enforcement.

## First test (write it red first)
Selecting `Cakes & bakes > Holiday` in CategoryAssignSheet and saving writes that category's plain UUID to the working copy's `content.categoryId`; clearing it removes categoryId.

## Acceptance criteria
- [ ] The recipe header/scaffold + Category chip opens CategoryAssignSheet using CategoryTree in pick/radio mode. Top-level categories and one-level children are selectable and labelled with their path, for example `Cakes & bakes > Holiday`. This completes the Category chip slot reserved by the M3 scaffold.
- [ ] A recipe has at most one `categoryId?: CategoryId`; TypeScript uses the branded type and JSONB stores a plain string UUID. The display-only `category` label is never persisted by this sheet, and clearing selection sets the optional categoryId to undefined rather than an empty string.
- [ ] Sheet Save updates the local working copy through the existing copy-on-write/draft path. The saved original is not mutated in place, autosave remains owned by the draft layer, and Cancel discards local selection changes.
- [ ] Deleting an empty category opens ConfirmDialog; confirmation calls the owner-scoped delete_category RPC from organising-and-search-01 and removes the category from the tree only after success. Cancel leaves it intact.
- [ ] A category with child categories cannot be deleted until its children are moved or removed. A category assigned to saved recipes is blocked with a calm dialog stating how many recipes use it, matching the P8 Organise deletion state and including the title "Move or empty this category first"; no recipe is silently made uncategorised.
- [ ] The blocked dialog offers `Move recipes to another category` and Cancel. The picker requires an explicit target category and confirmation; the bulk action changes only the affected recipes' categoryId in an owner-scoped operation, preserving other body fields and IDs. Deletion is retried or reconfirmed only after reassignment, and any failure leaves the source category intact.
- [ ] A Vitest database integration test calls delete_category directly and proves that an in-use category and a parent with children are refused, an empty owned category can be deleted, and another user's category cannot be deleted. UI tests cover the count message, explicit move/cancel flow and failed deletion.
- [ ] The category label displayed in the recipe header is resolved from the assigned CategoryId, so category renames propagate without changing the recipe ID. When offline, assigning, moving and deleting controls are disabled with `Editing needs a connection`, tested by component mock.

## Likely files
- src/app/organise/CategoryAssignSheet.tsx
- src/app/organise/deleteCategory.ts
- src/app/organise/CategoryAssignSheet.test.tsx
- src/app/organise/deleteCategory.test.ts
- tests/db/delete_category.test.ts

## Estimate
About 180 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
