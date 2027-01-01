# Tags UI: add, suggest, assign

Spec: ../specs/organising-and-search.md
Depends on: organising-and-search-03, design-system-and-app-shell-04, recipe-editor-and-view-08

## Outcome
The recipe header and blank scaffold have a working + Tags chip and EditSheet: tags can be suggested, added, removed and saved as lowercase strings on the working copy.

## First test (write it red first)
Typing `Ital` shows the existing `italian` suggestion; selecting it and saving adds only `italian` to the working copy's tags and leaves the supplied saved recipe unchanged.

## Acceptance criteria
- [ ] The + Tags chip is rendered on the recipe working copy/header and fills the scaffold's reserved Tags slot. It opens an EditSheet containing TagInput and removable Chips for all assigned tags; any number of tags is supported.
- [ ] Suggestions come from a selector over the current user's loaded saved recipe list (`recipes.content.tags`), using the canonical helpers from organising-and-search-03 to collect usage counts and exclude tags already assigned to the current working copy. Draft-only tags are not suggested.
- [ ] Typing `Ital` suggests existing `italian`. Enter or comma accepts the highlighted existing suggestion; an exact normalised input such as `Italian` reuses existing `italian` instead of adding a duplicate.
- [ ] When no exact existing tag matches, the sheet offers explicit creation and Enter/comma can add the new trimmed/lowercased tag once. Blank or whitespace input adds nothing, and all assigned tags are stored as canonical lowercase strings in the body `tags` array.
- [ ] Save applies the complete tag array locally through the existing copy-on-write draft update path; clearing all tags stores an empty array. Cancel and Escape discard sheet-local changes and no action writes directly to the saved recipe.
- [ ] TagInput follows its card in docs/design/prompts/11-components-recipe.md, works on phone and desktop, and can be reused by the Organise Tags-tab shell without introducing a second tag format.
- [ ] With online=false, adding, removing and saving tags is unavailable and shows `Editing needs a connection` in a component test; viewing the saved version is read-only.

## Likely files
- src/app/organising/TagInput.tsx
- src/app/organising/TagInput.test.tsx
- src/app/organising/RecipeTagsSheet.tsx
- src/app/organising/RecipeTagsSheet.test.tsx

## Estimate
About 180 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
