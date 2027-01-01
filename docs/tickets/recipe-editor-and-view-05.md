# Editor: sections and steps

Spec: ../specs/recipe-editor-and-view.md
Depends on: recipe-editor-and-view-01, design-system-and-app-shell-04, drafts-and-saving-06

## Outcome
She can add, edit and remove sections and their inline steps. Reordering is owned by recipe-editor-and-view-09, body-note editing by recipe-editor-and-view-06, and Uses ingredients editing by recipe-editor-and-view-07.

## First test (write it red first)
Typing a step and pressing Enter creates the next empty step, assigns each a distinct client StepId and focuses the new step input.

## Acceptance criteria
- [ ] + Add section creates a section with a client SectionId and focuses its title input. Section title and optional intro text can be edited inline, and a section can be removed with confirmation when it contains content.
- [ ] Add step uses an inline input; Enter creates the next empty step and focuses it. Step text can be edited inline, and an individual step can be removed without renumbering its stored ID.
- [ ] Every new step gets a client-generated branded `StepId`, represented as a plain string in JSON, from the ID factory. React keys and entity references use these stable IDs, never array indices, and text edits preserve the ID.
- [ ] One untitled section is presented as a plain method list with an Add step input and no redundant forced title heading. A newly titled section shows its title; multiple sections retain their own headings and step numbering.
- [ ] Existing optional section/step image references and placement slots are preserved during text edits. Image add, upload and controls are supplied by the image-editor tickets rather than duplicated here.
- [ ] This slice is add/edit/remove only: it does not reorder sections or steps, edit body notes, or implement the Uses ingredients picker. Those seams are explicitly owned by recipe-editor-and-view-09, recipe-editor-and-view-06 and recipe-editor-and-view-07 respectively.
- [ ] Title, section and step edits update the local working copy through the supplied draft update path and never mutate the saved input directly. Cancel and confirmed-delete flows leave all other entities unchanged.
- [ ] When online=false, editing controls are disabled with `Editing needs a connection`; viewing the saved version is read-only. Both are tested with a component mock, without an offline-ticket dependency.

## Likely files
- src/app/recipe/editor/SectionsForm.tsx
- src/app/recipe/editor/SectionsForm.test.tsx
- src/app/recipe/editor/StepEditor.tsx
- src/app/recipe/editor/StepEditor.test.tsx

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
