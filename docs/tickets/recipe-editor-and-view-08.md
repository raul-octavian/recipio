# Blank recipe scaffold with inline actions and a what-is-missing status

Spec: ../specs/recipe-editor-and-view.md
Depends on: recipe-editor-and-view-03, recipe-editor-and-view-04, recipe-editor-and-view-05, recipe-editor-and-view-06, drafts-and-saving-06, drafts-and-saving-07

## Outcome
A fresh /recipes/:id route can render the real blank recipe screen with focused inline actions and a pure what-is-missing status, without creating a server draft until the first actual edit. It also handles untouched reload and eligible local recovery backup restoration.

## First test (write it red first)
A fresh blank scaffold focuses the title input and shows `Needs: title, 1 ingredient, 1 step`; supplying the three required parts turns the existing banner action into `Save recipe`.

## Acceptance criteria
- [ ] Given a fresh client-generated RecipeId and direct route state for /recipes/:id, the scaffold renders in place. The Add screen owns the Type it in choice, ID generation and one-time navigation; this ticket never replaces the ID on Save.
- [ ] The title input is focused on open, Dry and Wet empty ingredient groups are visible, and one untitled section renders as a plain method list with an inline Add step action. Required blocks stay visible rather than being hidden behind menus.
- [ ] The working M3 optional chips are + Servings, + Time and + Oven, each opening its EditSheet from recipe-editor-and-view-03. Reserved Category and Tags slots are not non-functional disabled buttons; the remaining two chips are supplied by M4 organise tickets. This is the M3 subset of the blank scaffold in docs/design/app-map.md.
- [ ] The root + Add a note affordance uses recipe-editor-and-view-06; group/quick-add and Add step/Add section actions reuse recipe-editor-and-view-04 and recipe-editor-and-view-05. Empty groups and the method block each have one clear inline action.
- [ ] The status uses the existing pure missing-fields/validation contract to report title, 1 ingredient and 1 step as applicable. The DraftBanner shows `Needs: title, 1 ingredient, 1 step` initially and switches to the existing primary `Save recipe` when all three requirements are met, with `Discard draft` and the single truthful autosave status line from drafts-and-saving-06.
- [ ] An untouched scaffold writes no server draft. The first actual edit creates a draft through the copy-on-write/autosave path; Save recipe, Discard draft and later Save keep the same /recipes/:id URL and mounted screen.
- [ ] Reloading a never-saved client-only /recipes/:id with no saved recipe/server draft and no eligible local recovery backup renders the calm `This new recipe wasn't started` state with `Start a new recipe` -> /add and `Back to Recipes`.
- [ ] When an eligible browser recovery backup exists for that ID, the working copy is restored under drafts-and-saving-07 version rules. A stale backup never overwrites a newer server draft, and offline editing remains disabled.
- [ ] The core new-blank layout matches P3 for this M3 slice in docs/design/prompts/20-pages.md; tests directly mount the fresh-ID state rather than duplicating the Add screen's navigation tests. With online=false, the scaffold is read-only with `Editing needs a connection`.

## Likely files
- src/app/recipe/editor/BlankScaffold.tsx
- src/app/recipe/editor/BlankScaffold.test.tsx
- src/app/recipe/editor/UntouchedRecipe.tsx
- src/app/recipe/editor/UntouchedRecipe.test.tsx

## Estimate
About 240 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
