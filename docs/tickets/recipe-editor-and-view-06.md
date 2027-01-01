# Editor: notes

Spec: ../specs/recipe-editor-and-view.md
Depends on: recipe-editor-and-view-01, design-system-and-app-shell-04

## Outcome
She can add, edit or clear the single optional body note on the recipe root, a section or a step. The reusable NoteEditorFields component is also supplied for the ingredient sheet in recipe-editor-and-view-10.

## First test (write it red first)
Opening Add note on a step, entering text, enabling Important and saving sets that step's `note` to `{text, important: true, doAhead: false}` without changing sibling entities.

## Acceptance criteria
- [ ] Recipe root, section and step each show + Add a note when `note` is absent and Edit note when present, opening a note EditSheet with a labelled text input, Important switch and Do ahead switch.
- [ ] A new note defaults both booleans to false. Save writes exactly one optional `{text, important, doAhead}` object to the selected entity; no `notes` array, SQL notes table or polymorphic relationship is introduced.
- [ ] An explicit Clear note action sets that entity's optional note to undefined. Cancel, Escape and backdrop dismissal change neither the note nor any other working-copy field.
- [ ] Edits apply locally through the working-copy/copy-on-write path. The first persisted change to a saved recipe is handled by the draft layer; this sheet does not save the recipe directly.
- [ ] `NoteEditorFields` in src/app/recipe/editor/NoteEditorFields.tsx is a reusable controlled form for the optional Note and is exported for the ingredient sheet in recipe-editor-and-view-10, which owns ingredient note actions and inline note editing.
- [ ] Important notes render with the established important highlight in the existing view. A note with `doAhead: true` is included by the derived Before-you-start selector, and ingredient note text remains available for inline rendering after the ingredient name.
- [ ] Recipe/section/step note-sheet content and callbacks are exposed for the shared single-open sheet host in recipe-editor-and-view-07; this ticket does not create a competing section or ingredient details form.
- [ ] Body notes edited here are distinct from M6 `personal_notes` review notes and are never stored as post-cooking comments. With online=false, note controls are disabled with `Editing needs a connection`, asserted using a component mock; viewing saved is read-only.

## Likely files
- src/app/recipe/editor/NoteEditorFields.tsx
- src/app/recipe/editor/NoteEditorFields.test.tsx
- src/app/recipe/editor/NotesForm.tsx
- src/app/recipe/editor/NotesForm.test.tsx

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
