# Multiples table builder (domain)

Spec: ../specs/printing.md
Depends on: units-scaling-06

## Outcome
One pure function turns a recipe body and a list of portion multiples into table rows with one formatted cell per multiple, reusing the shared scaling, conversion and formatting pipeline so the printout always matches the on-screen view.

## First test (write it red first)
Building the table for multiples [1, 2] on the fixture recipe gives two quantity columns, a doesNotScale salt row that is identical in both columns, and a pieces row rounded half up per column.

## Acceptance criteria
- [ ] `buildMultiplesTable(body, multiples, options?)` in `src/domain/print/multiplesTable.ts` is pure TypeScript: no React, no Supabase, no DOM, tested in the Vitest node environment.
- [ ] Multiples default to [1, 1.5, 2, 3]. The input is validated and sliced to at most FOUR columns: duplicates removed, non-positive or non-finite values rejected, order ascending. Unit test: five requested multiples produce four columns.
- [ ] Each numeric amount is scaled per multiple through the shared `scale()` from `src/domain/scaling/scale.ts`. Rows with `doesNotScale: true` are unchanged in every column (test: salt identical at 3x), and numbers inside step text are never scaled.
- [ ] Conversion uses the SAME pure `convertForDisplay` pipeline as the view unit switch (`units-scaling-06`) followed by `formatAmount` (`units-scaling-01`). The function accepts an optional `unitMode: 'original' | 'metric' | 'imperial'` defaulting to 'original', plus an optional `densities` lookup of catalog `density_g_per_ml` values keyed by catalog `ingredientId`, both supplied by the caller; the builder looks up each row's density from `densities` and calls `convertForDisplay(amount, unit, { unitMode, densityGPerMl })` (exact signature from `units-scaling-06`). There is no catalog lookup inside the domain function. With 'original' the stored unit is kept; with metric or imperial the result matches the on-screen switch exactly.
- [ ] EVERY cell text comes from `formatAmount` (decimals only): `pieces` round half up per column with a minimum of 1 when the stored amount is greater than 0; `g` and `ml` are whole numbers from 10 and have one decimal below 10; other canonical units and custom units use up to 2 decimals. A custom or unknown unit is never converted and never guessed.
- [ ] The result is structured for the view to render: groups `{ name, rows: { id, name, note?, cells }[] }` where each cell is `{ text: string, approximate: boolean, roundedPiece: boolean }`. `approximate: true` marks a density-converted cell (rendered later with `~`) and `roundedPiece: true` marks a pieces cell whose scaled value was rounded. The builder returns flags and never bakes marker characters into `text`.
- [ ] An ingredient with `amount` undefined gives an empty cell text '' in every column - never 'undefined', never NaN - while its `name` and optional inline `note.text` are still returned.
- [ ] Ingredient group headings (Dry, Wet and any custom group name) are preserved as dividers in body order, with ingredient rows under their own group in their original order, each row keeping its `IngredientInstanceId` and its optional inline note.
- [ ] Only the fixture group shape `{ name, ingredients }` under `ingredientGroups` is consumed, the input is never mutated, and a test asserts deep equality of the input before and after the call.

## Likely files
- src/domain/print/multiplesTable.ts
- src/domain/print/multiplesTable.test.ts

## Estimate
About 170 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
