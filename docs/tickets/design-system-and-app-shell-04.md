# EditSheet and ConfirmDialog

Spec: ../specs/design-system-and-app-shell.md
Depends on: design-system-and-app-shell-03, design-system-and-app-shell-06

## Outcome
One EditSheet component is a bottom sheet on phones and a dialog on desktop. Its Save applies local form values to the working copy only. ConfirmDialog handles Discard draft and destructive delete confirmations.

## First test (write it red first)
In a Vitest component test, at 700 px EditSheet renders as a sheet; at 900 px as a dialog (mocked viewport).

## Acceptance criteria
- [ ] EditSheet is a bottom sheet below 768 px and a centred dialog from 768 px upwards
- [ ] Its footer has Cancel (ghost) and Save (primary); Save applies the sheet values to the local working copy and never promotes the draft
- [ ] This is local apply: the first persisted change to a saved recipe creates a draft by copy-on-write and feeds the two-second autosave flow
- [ ] Focus is trapped and returns to the trigger; Escape and backdrop click cancel without applying changes
- [ ] ConfirmDialog has a destructive variant and is used for Discard draft and destructive deletes
- [ ] Both components have Storybook stories in light and dark and registry entries in this PR
- [ ] Built from the EditSheet and ConfirmDialog cards in docs/design/prompts/10-components-shared.md; the states page matches the card

## Likely files
- src/components/EditSheet.tsx
- src/components/ConfirmDialog.tsx
- src/components/EditSheet.stories.tsx
- src/components/ConfirmDialog.stories.tsx
- docs/design/components.md

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
