# Quick-add ingredient parser (domain)

Spec: ../specs/design-system-and-app-shell.md
Depends on: units-scaling-01

## Outcome
A pure domain function in src/domain/recipe/quickAdd.ts turns typed text into an optional numeric amount, optional unit and a display-name candidate for the app layer to link to the ingredient catalog.

## First test (write it red first)
In a Vitest node test, '200 g flour' parses to { amount: 200, unit: 'g', name: 'flour' }, with amount as the number 200.

## Acceptance criteria
- [ ] '200 g flour' gives { amount: 200, unit: 'g', name: 'flour' }; '2 eggs' gives { amount: 2, unit: 'pieces', name: 'eggs' }
- [ ] Typed fractions convert immediately: '1/2 tsp salt' gives { amount: 0.5, unit: 'tsp', name: 'salt' }, and '1 1/2 cup milk' gives { amount: 1.5, unit: 'cup', name: 'milk' }
- [ ] Pinch and to-taste rule: pinch is a canonical unit; an explicit amount is parsed (1 pinch salt -> { amount: 1, unit: 'pinch', name: 'salt' }), and a recognised pinch phrase without an amount defaults to 1 (a pinch of salt -> { amount: 1, unit: 'pinch', name: 'salt' }). salt to taste -> { amount: undefined, unit: undefined, name: 'salt' }; bare to taste uses the name-only fallback
- [ ] Unparseable free text falls back to { name: fullText, amount: undefined, unit: undefined }; no unit is guessed
- [ ] The returned name is candidate text for catalog auto-linking in the app layer (ingredient-catalog-04 / recipe-editor-and-view-04); the parser performs no linking
- [ ] The parser is pure TypeScript tested in the Vitest node environment, with no React, Supabase, IngredientPicker or browser/DOM imports

- [ ] Common unit token aliases are normalised to canonical units at parse time (explicit small alias table applied ONLY to the parsed unit token: cups -> cup, gram/grams/gr -> g, kilogram/kilograms -> kg, milliliter/milliliters/millilitre/millilitres -> ml, liter/liters/litre/litres -> l, teaspoon/teaspoons -> tsp, tablespoon/tablespoons -> tbsp, ounce/ounces -> oz, pound/pounds -> lb, pieces/pc/pcs -> pieces, pinches -> pinch); unknown or custom unit tokens are kept as typed and never guessed
- [ ] Returned `name` is trimmed and stripped of surrounding stray punctuation (leading/trailing commas, colons or hyphens), with internal characters kept; catalog auto-link matching runs against this cleaned name via normalisation

## Likely files
- src/domain/recipe/quickAdd.ts
- src/domain/recipe/quickAdd.test.ts

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
