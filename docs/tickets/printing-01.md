# Print layout: one layout, images on or off

Spec: ../specs/printing.md
Depends on: design-system-and-app-shell-07, recipe-model-02

## Outcome
`/recipes/:id/print` opens one clean printable layout for the SAVED version of a recipe, with an images on/off switch and a browser Print action. A pending draft never appears in the printout, and the rule that combines the switch with each image's `print` flag is closed, explicit and unit tested.

## First test (write it red first)
With images off, the print layout of a recipe holding a main image, a step image and a plating image renders no image elements at all; and when a pending draft exists for the same recipe, the layout renders the saved content and ignores the draft.

## Acceptance criteria
- [ ] Route `/recipes/:id/print` is the print page (already declared in docs/design/app-map.md) and renders a settings card plus the printable sheet, following page card P6 in docs/design/prompts/20-pages.md (phone: settings card, preview, sticky bottom bar; desktop: 320 px settings column beside a scrollable preview).
- [ ] The layout loads and renders the SAVED recipe version only. If a pending draft exists for that recipe, the printout still uses the saved content and ignores the draft entirely. Explicit component test: saved title plus a different draft title -> the sheet shows the saved title.
- [ ] The "Print images" Switch defaults to on. The exact rule lives in a pure domain helper `selectPrintImages(images, imagesOn)` in `src/domain/print/selectImages.ts`: images OFF returns no images regardless of any `print` flag; images ON returns only entries with `print === true` AND `role !== 'original'`. Vitest node tests cover all combinations of switch and flag, including `original` with `print: true`.
- [ ] The decision is stated in code comments and in the ticket tests, closing the old open question: original images never print under any setting, including when the switch is on and a body wrongly says `print: true`.
- [ ] The sheet is one white page with black text and clean typography: serif title 20 pt, one fact line (servings, timings, derived total, oven with preheat), then the method as plain numbered steps by section with serif section titles. The settings UI may follow light and dark, the sheet is always white (`print:bg-white print:text-black`).
- [ ] The main image, when the rule above selects it, renders about 40 mm high at the top of the sheet; selected step and plating images render at their placement.
- [ ] A multiples control slot and the helper line "The recipe's own quantities are for 1 portion." are reserved in the settings card and sheet for `printing-04`, which fills them; this ticket renders the layout shell and the images toggle and declares no dependency on that later ticket.
- [ ] "Print" calls `window.print()`; a secondary "Save as PDF" control explains that the browser print dialog provides PDF output. No PDF library is added.
- [ ] When no saved recipe exists at that id, the page shows a calm message with a link back to the recipe instead of an empty sheet, and a loading placeholder is shown while the saved recipe loads.
- [ ] Vitest component tests cover images on, images off, the saved-version-only rule and the `window.print()` call; the pure image selection is tested in the Vitest node environment.

## Likely files
- src/domain/print/selectImages.ts
- src/domain/print/selectImages.test.ts
- src/app/print/PrintPage.tsx
- src/app/print/PrintLayout.tsx
- src/app/print/print.css
- src/app/print/PrintLayout.test.tsx

## Estimate
About 220 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
