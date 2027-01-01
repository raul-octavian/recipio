# Density on the ingredient and approximate conversion

Spec: ../specs/ingredient-catalog.md
Depends on: ingredient-catalog-04, units-scaling-03

## Outcome
The user can enter a density on an ingredient, and approximate cups/ml to grams conversion uses that catalog density.

## First test (write it red first)
1 cup converts to grams with the density 0.53 saved on the linked ingredient and says 'needs density' without one.

## Acceptance criteria
- [ ] User can enter and edit density_g_per_ml on the ingredient (owner-scoped update under the existing RLS; density_source stays 'user')
- [ ] A reusable DensityInput field component lives in src/app/ingredients/ so ingredient-catalog-09 (My ingredients) reuses it instead of building a competing form
- [ ] Approximate cups/ml to grams conversion uses the catalog density of the linked ingredientId via units-scaling-03 and formats the result through formatAmount with the '~' approximate marker
- [ ] Unknown or missing density shows 'needs density' with a prompt to add it; an unlinked row (no ingredientId) gets no density conversion
- [ ] No built-in density table; density is passed in as a number, never looked up inside the pure domain converter

## Likely files
- src/app/ingredients/DensityInput.tsx
- src/app/ingredients/DensityInput.test.tsx
- src/app/ingredients/densityConversion.ts

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
