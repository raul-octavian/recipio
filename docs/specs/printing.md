# Printing

## Problem
She prints recipes for the kitchen and wants them clean, readable and, where possible, on one page. Scaling to several batches while cooking is common, so the printout shows quantities for several multiples. In scope: one print layout, the multiples table, notes grid, QR codes, fit-to-page. Out of scope: the rolodex card and other layouts (later), print preview and size estimate (later).

## Discovery
- Files: `src/app/print/` (print settings page at `/recipes/:id/print`, print layout, print CSS), pure domain builders in `src/domain/print/` (multiples table) reusing `src/domain/units/` (`convertForDisplay` and `formatAmount`) and `src/domain/scaling/` (scaling rules) so screen view and printout format identically.
- Flows: recipe menu -> Print -> `/recipes/:id/print` > choose images on or off and multiples columns (defaults from account profile) > browser print or Save as PDF. Scanning the printed recipe QR later (`?from=print`) opens the owner-only recipe and auto-logs once/day with Toast Undo when `cookLog` is enabled (M6).
- Views: print settings/preview page and print layout on A4 (US Letter for US users).
- Data: default multiples on the profile (`accounts-and-data-02` print defaults, default `1, 1.5, 2, 3`); no new tables. Print reads **saved recipes only** (never drafts).

## Decisions
- One layout. Print settings controls are **images on/off AND multiples column selection** (not images alone). **How image switch and per-image print flags combine (closed decision):** images OFF hides all images regardless of flags; images ON prints only images with `print: true` set in the editor. Original notebook/reference images (role `original`) never print; main images have `print: true` by default per images spec.
- Ingredient table: each ingredient shows quantities for multiples of the portion, computed by the shared scaling engine and formatted with **`formatAmount`** (decimal-only, unit-category rounding: pieces whole half-up min 1, `g`/`ml` whole >= 10 and 1 decimal < 10, up to 2 decimals for `kg`/`l`/spoons/cups/oz/lb/custom units). Default multiples are `1, 1.5, 2, 3`, at most four columns selected at print time (choices up to 5 per P6 chip group), default settable on the profile print defaults and editable at print time. Choosing one multiple gives a one-column print. Ingredient group headings stay as row dividers. Approximate density-converted amounts carry `~` and follow the same non-destructive `convertForDisplay` rules as the recipe view. All columns update together through the same pure functions.
- Notes print in a separate clean grid from the body `note` fields (recipe root, sections, steps, and ingredient notes where applicable), each labelled by where it applies; `important` notes also get a small marker inline. **Body `note` fields print; `personal_notes` (private review notes) never print.** Numbers inside step text are not scaled (multiples table carries quantities; if portions/multiples differ from 1 the printout notes that step numbers stay as written).
- **QR codes on printouts:** up to two small QR codes — the **source QR only when origin is a link**, and the **recipe QR only when feature flag `cookLog` is enabled** (off in M4 POC; turned on in M6 with QR logging). When shown, the recipe QR encodes the owner-only deep link `/recipes/:id?from=print`; scanning as the signed-in owner auto-logs once per recipe per day and shows Toast with Undo (no separate confirmation banner); scanning signed out or as a non-owner never logs and sees no private content. `printing-02` builds the QR component and placement in M4 with tests (flag off by default), and `cook-log-and-reminders-05` verifies recipe QR appears on printouts when `cookLog` is enabled.
- If a recipe does not fit one page, shrink to a minimum readable size, then continue on a second page.
- Print goes through the browser print dialog, which also gives "Save as PDF".

## Acceptance criteria
- [ ] A short recipe prints on one A4 page with the multiples table.
- [ ] Images OFF hides every image; images ON shows exactly the images with `print: true` (originals always excluded); only `print`-flagged main/plating/step images appear.
- [ ] Print settings allow choosing images on/off and up to four multiples columns; selecting multiples 1 and 2 prints exactly two quantity columns formatted with `formatAmount`.
- [ ] Pieces round per column (half-up, minimum 1) and approximate/rounded cells are marked.
- [ ] Body notes appear in the grid with their labels and `important` markers; `personal_notes` never appear anywhere in the print layout.
- [ ] A very long recipe flows to page two and text never goes below the minimum size.
- [ ] Source QR renders only for link origins; recipe QR renders only when `cookLog` feature flag is enabled and encodes `/recipes/:id?from=print`.

## Test plan
Vitest domain tests for the multiples table builder (multiples, `formatAmount` rounding, `doesNotScale`, approximate density flags, conversion) and pure image-flag filtering; component tests for the layout content and QR visibility flags; Vitest component check that `personal_notes` are absent. Visual check by hand on A4 and Letter. Not tested: browser print engines themselves.

## Risks and open questions
- Browser print CSS differs between Safari, Chrome and Firefox; check on her phone and laptop.
- Four columns on a phone-sized print preview may feel cramped; the paper is what matters.

## Size and slicing
6 tickets. Each is one PR targeting under 300 lines of handwritten runtime code and never over 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded); smoke tests written red-first with Vitest, with exhaustive edge cases in adjacent follow-up test tickets where listed.

- printing-01: Print layout: one layout, images on or off
- printing-02: QR codes on the printout
- printing-03: Multiples table builder (domain)
- printing-04: Multiples table in the layout and print defaults
- printing-05: Notes grid
- printing-06: Fit to page and second page
