# Fit to page and second page

Spec: ../specs/printing.md
Depends on: printing-04, printing-05

## Outcome
A recipe normally fits one page at 100%. If it is taller, the sheet steps down in scale to a readable minimum and then flows onto a second page without cutting an ingredient line, a step or a note in half. A4 and US Letter both print correctly.

## First test (write it red first)
The pure fit chooser returns scale 1 with needsSecondPage false for short content, a stepped scale at or above the minimum for medium overflow, and the minimum scale with needsSecondPage true for very tall content.

## Acceptance criteria
- [ ] Pure fit logic in `src/domain/print/fit.ts`: `chooseFitScale(contentHeight, printableHeight, options?) -> { scale, needsSecondPage }`. Table-driven Vitest node tests: short content -> scale 1 and needsSecondPage false; medium overflow -> a stepped scale below 1 and at or above MIN_SCALE on one page; very long content -> MIN_SCALE and needsSecondPage true.
- [ ] Constants are explicit and exported: `MIN_SCALE = 0.8` and scale steps [1, 0.95, 0.9, 0.85, 0.8]. The minimum readable body text floor is 10 pt, enforced in CSS as `font-size: max(10pt, calc(10.5pt * var(--print-scale)))` so scaling never takes body text below 10 pt (the floor is stated numerically, not left to the browser).
- [ ] The scale is applied as a stepped CSS custom property `--print-scale` plus one class per step (`print-scale-100`, `-95`, `-90`, `-85`, `-80`) on the sheet, so the printed result is deterministic and unit testable instead of a continuously recomputed value.
- [ ] The inputs are numbers only: a pure helper converts mm/in to px for the printable page height (A4 297 mm and US Letter 279.4 mm, each minus 15 mm or 0.6 in margins) and the preview container supplies the measured content height. `src/domain/print/fit.ts` never touches the DOM.
- [ ] A4 and US Letter are both supported through relative mm and in sizing in `print.css` plus print media queries. There is NO hard-coded A4 clipping box, so the browser print dialog can choose the paper size and a Letter user gets correct margins (0.6 in) and nothing clipped.
- [ ] Pagination rules in `print.css`: `break-inside: avoid` on every ingredient row, every step, every note cell and the footer QR block; `break-after: avoid` on section headings so a step label is never orphaned at the foot of page one; the multiples table header repeats on the next page (`thead` with table-header-group).
- [ ] When `needsSecondPage` is true the content flows cleanly onto a second sheet, and the on-screen preview shows two sheets with the faint label "Page 2 of 2" per P6. The printed output is not forced to exactly two pages: a third page is allowed if the content genuinely needs it, and only the preview label is capped.
- [ ] `src/app/print/useFitScale.ts` wires the measured preview height to the pure chooser (resize observation in the app layer only) and returns the scale class plus the page count for the preview.
- [ ] Tests cover the fit chooser table, the mm/in conversion helper and the scale-class selection with Vitest; a manual print check in Chrome, Safari and Firefox on A4 and on Letter is recorded in the PR description, since browser print engines are not automated (per the spec test plan).

## Likely files
- src/domain/print/fit.ts
- src/domain/print/fit.test.ts
- src/app/print/useFitScale.ts
- src/app/print/useFitScale.test.ts
- src/app/print/print.css

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
