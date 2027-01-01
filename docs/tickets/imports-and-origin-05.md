# Paste text: model output schema and mapping (domain)

Spec: ../specs/imports-and-origin.md
Depends on: imports-and-origin-01, design-system-and-app-shell-09

## Outcome
Define the one strict AI extraction output schema shared by pasted text, link AI fallback and photo import, and map its copied strings deterministically into the normal recipe body without inventing missing data.

## First test (write it red first)
A strict extraction fixture with `amountText: '1 1/2'` and `unitText: 'cup'` maps to numeric `amount: 1.5` and `unit: 'cup'` while a null title stays absent and a blank step stays available for review; the same suite rejects an extra unknown key and asserts that copied tips have `important: false` and `doAhead: false`.

## Acceptance criteria
- [ ] `src/domain/import/extractSchema.ts` exports the canonical AI extraction Zod schema using `.strict()`. Paste text, link AI fallback and photo import all validate against this one schema; unknown keys and wrong field types are rejected before mapping.
- [ ] The copied answer has `title: string | null`, `servings: number | null`, `timings` as `{ label: string, minutes: number | null }` entries, an oven value that is null or `{ temperature: number | null, unit: 'C' | 'F' | null, preheatFirst: boolean | null }`, and `sections` as `{ title: string | null, text: string | null, steps: string[] }`. Copied `notes` and `tips` are string arrays, empty when absent. Instructions remain verbatim step strings and unknown scalars remain null rather than guesses.
- [ ] Ingredients may be supplied as flat `ingredients` entries of `{ amountText: string | null, unitText: string | null, name: string }` or as `groups` of `{ name, ingredients: [...] }`. Both shapes are strict. When groups are supplied, preserve their order and names; otherwise non-empty flat ingredients become one group named `Ingredients`. With no ingredients, create no empty Dry/Wet groups and invent no items.
- [ ] The pure mapper `mapExtractionToDraft(parsed, makeIds)` reuses the fraction-aware amount helper exported from `src/domain/recipe/quickAdd.ts` by `design-system-and-app-shell-09`, extending that existing helper rather than writing a second parser. `'1/2'` becomes 0.5, `'1 1/2'` becomes 1.5 and `'200'` becomes 200. An unknown or null `amountText` leaves `amount` undefined and still creates the row with its copied name; `unitText` remains free text when present.
- [ ] The mapper uses supplied groups when present, otherwise the single `Ingredients` group. It assigns fresh unique ingredient instance IDs, section IDs and step IDs through the injected `makeIds` factories from `src/domain/ids.ts`. Imported ingredient rows omit catalog `ingredientId` at this domain boundary, so catalog identity is never guessed.
- [ ] A null or empty section title maps to an untitled section that the recipe UI renders as a plain method list. Blank step text is retained for the review flags rather than replaced with invented wording. Null or unusable title, servings, timing and oven values are omitted rather than filled with made-up defaults.
- [ ] Copied notes and tips are joined in source order into the root body `note.text`. The mapped note explicitly uses `important: false` and `doAhead: false`, and absent notes/tips omit the note; the model never infers importance or do-ahead flags.
- [ ] The mapper returns extracted DraftRecipe fields and does not invent an origin. Paste, link and photo adapters attach their canonical origin from `imports-and-origin-02` and then run complete DraftRecipe validation plus `runImportModuleContractTests`. The resulting body feeds `deriveImportReviewFlags` in `imports-and-origin-12`, without persisting review flags.
- [ ] This mapping code is pure TypeScript with Zod and pure domain IDs/parser only: no Supabase, `fetch`, React, DOM or browser-storage imports. Sanitised paste, link and photo fixture outputs run through the shared contract tests.

## Likely files
- src/domain/import/extractSchema.ts
- src/domain/import/extractSchema.test.ts
- src/domain/import/mapExtraction.ts
- src/domain/import/mapExtraction.test.ts
- src/domain/import/fixtures/extraction/*.json
- src/domain/recipe/quickAdd.ts (export shared amount parser if needed)

## Estimate
About 240 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
