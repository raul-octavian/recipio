# Image controls in the editor: role, placement, print flag

Spec: ../specs/images.md
Depends on: images-03, design-system-and-app-shell-04

## Outcome
She can add a photo from the recipe screen and choose its role, its placement and whether it prints. Every choice is written to the draft working copy through the existing copy-on-write draft flow, and nothing is written straight to the saved recipe.

## First test (write it red first)
A newly added image defaults to print off unless its role is main, and an image whose role is original can never be stored with print true.

## Acceptance criteria
- [ ] The photo sheet (ImageSlot edit controls, matching the Photo card in P4 of docs/design/prompts/20-pages.md) has visible labels and 44 px controls: a Select "Role" (main, step, plating, original), a labelled placement picker (Header, a specific section, or a specific step, with section titles and step numbers as options) and a Switch "Prints".
- [ ] Adding an image runs the pure shrink loop from `images-01`, then the upload helper from `images-02`, and only then appends one metadata entry (`id`, `path`, `role`, `print`, `placement`) to the working copy. A shrink or upload failure shows a plain message and adds no entry at all.
- [ ] Print defaults: a new image with role `main` defaults to `print: true`; every other new image (step, plating, original) defaults to `print: false`.
- [ ] An image with role `original` always has `print: false`: the Prints switch is locked off with the helper text "Originals never print", and the apply function forces `print` to false for that role. A component test asserts that no interaction can store `print: true` on an original image.
- [ ] Placement is chosen only through the labelled picker: header, one specific section, or one specific step. Images CANNOT be freely dragged anywhere in the app (no drag handler is rendered, asserted in a test); an image otherwise stays with its section or step as those items are reordered.
- [ ] All edits update the working copy through the supplied draft update path (EditSheet "Save" is local apply; the first persisted change to a saved recipe creates the draft and the normal autosave takes over). Viewing `?v=saved` hides these controls.
- [ ] Removing an image in the editor removes only the metadata entry from the working copy; the Storage file is NOT deleted here, because `images-05` removes it after Save or Discard.
- [ ] An uploaded file can be left behind if she adds an image and then presses Discard draft; that orphan is cleaned from the discard image list in `images-05`, with the documented later orphan sweep as the fallback. No extra cleanup path is added here.
- [ ] With `online=false` all image editing controls are disabled and the visible reason is `Editing needs a connection`, asserted in a component test with a mocked online flag.
- [ ] Component tests cover the role defaults, the locked original print flag, placement selection, the no-free-drag rule, the shrink-then-upload-then-add order (both mocked) and the disabled offline state.

## Likely files
- src/app/images/ImageControls.tsx
- src/app/images/ImageControls.test.tsx
- src/app/images/PhotoSheet.tsx
- src/app/images/imageDraftOps.ts
- src/app/images/imageDraftOps.test.ts

## Estimate
About 240 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
