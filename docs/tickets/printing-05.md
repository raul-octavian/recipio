# Notes grid

Spec: ../specs/printing.md
Depends on: printing-01, recipe-model-02

## Outcome
The body notes of a recipe - recipe root, sections, steps and ingredients - print in a clean labelled grid, with important notes carrying a marker that survives a black-and-white laser printer. Private post-cooking review notes are never read and never printed.

## First test (write it red first)
A step note appears in the grid labelled "Step 2 - Dough" and an ingredient note appears labelled "Flour (ingredient)", while a recipe with no note fields at all renders no grid and no "Notes" heading.

## Acceptance criteria
- [ ] Pure helper `collectPrintableNotes(body)` in `src/domain/print/notes.ts` returns `{ text, important, label }[]` from the singular `note` fields defined in `recipe-model-02`: the recipe root note, each section note, each step note and each ingredient note. It is pure domain code (no React, no Supabase, no DOM) with Vitest node tests for labels, order and empty input.
- [ ] Labels are explicit and stable: "Recipe" for the root note, "<Section title> (section)" (or "Section" for an untitled section), "Step <n>" with the section title appended when the section is titled (for example "Step 2 - Dough"), and "<Ingredient name> (ingredient)". Order is: recipe root, then sections in body order with the section note, then that section's step notes in step order, then ingredient notes in group and row order.
- [ ] Only note fields whose trimmed `text` is non-empty are returned and rendered; an absent `note` and a `text: ''` note are skipped. When a recipe has no printable notes the grid is hidden completely - no heading, no empty boxes (asserted by a test that the "Notes" heading is absent).
- [ ] `important: true` notes print with a small inline marker AND their text, marked so a monochrome laser print still shows it: a bold "!" in a 16 px square at the left plus a solid hairline border, never colour alone (per the NoteCallout print card in docs/design/prompts/11-components-recipe.md).
- [ ] The `doAhead` flag is carried in the returned entry as metadata for the caller but does not change the note text; do-ahead reminders belong to the on-screen Before-you-start strip, not to this grid.
- [ ] The grid matches the NotesGrid card: heading "Notes" in serif 12 pt, two columns and one column when there is a single note, each label in bold small text above the note text, black on white in print mode.
- [ ] `NotesGrid` accepts ONLY recipe body content (its props are the collected printable notes built from the body). It imports no Supabase client and no cook-log or review-note module, and a test asserts structurally that nothing outside the body can reach the grid.
- [ ] Personal review notes written after cooking (the `personal_notes` table added in M6) are NEVER read and NEVER printed. This ticket queries nothing outside the recipe body and declares no dependency on any cook-log ticket; a component test asserts that review-note text supplied outside the body never appears in the rendered print layout.
- [ ] An important note is recognisable both in the grid and at its own position on the sheet, because the same `important` flag drives the inline marker in both places.

## Likely files
- src/domain/print/notes.ts
- src/domain/print/notes.test.ts
- src/app/print/NotesGrid.tsx
- src/app/print/NotesGrid.test.tsx

## Estimate
About 170 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
