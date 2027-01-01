# Unit switch and the original-amount field

Spec: ../specs/units-scaling.md
Depends on: units-scaling-03, units-scaling-05, ingredient-catalog-07

## Outcome
She can switch the display unit at recipe level and see approximate amounts with the original stored amount beside them.

## First test (write it red first)
Switching to Metric shows '~ 710 g' beside the read-only original '3 cups' hint; switching back to Original hides the hint and nothing stored has changed.

## Acceptance criteria
- [ ] Metric / Imperial / Original display switch in the recipe view toolbar, default Metric, built from the UnitSwitch card in docs/design/prompts/11-components-recipe.md
- [ ] Uses the pure convertForDisplay pipeline: exact same-dimension conversions directly; cross-dimension conversions via the linked catalog ingredient's density from the ingredient catalog (ingredient-catalog-07 / loaded catalog index), marked '~' approximate
- [ ] A read-only original amount and unit hint, formatted with formatAmount (for example '~ 710 g' beside '3 cups'), is visible while a non-original display conversion is active
- [ ] With no density, or for an unlinked ingredient, the original amount only is shown (with a 'needs density' indicator per the units-scaling spec)
- [ ] Switching back to Original hides the original hint
- [ ] Portions changes never erase stored data or the original hint; the stored amount and unit are NEVER mutated
- [ ] The in-editor AmountUnitInput approximate-preview removal on amount edit is tested separately in design-system-and-app-shell-10; the view switch uses the shared pure pipeline that print multiples (printing-03) also rely on

- [ ] Exports pure `convertForDisplay(amount: number | undefined, unit: string | undefined, options?: { unitMode?: 'original' | 'metric' | 'imperial'; densityGPerMl?: number })` from `src/domain/units/convertForDisplay.ts` returning a structured result carrying converted numeric `amount`, output `unit`, `approximate` boolean, `needsDensity` boolean and ready-to-render decimal `displayText` via `formatAmount` (callers that already know a row's catalog density pass it as `densityGPerMl`; pure function performs no fetching)

## Likely files
- src/app/recipe/view/UnitSwitch.tsx
- src/app/recipe/view/UnitSwitch.test.tsx
- src/domain/units/convertForDisplay.ts

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
