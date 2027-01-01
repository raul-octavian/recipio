# Scaling engine

Spec: ../specs/units-scaling.md
Depends on: units-scaling-01, recipe-model-02

## Outcome
A pure domain function in src/domain/scaling/scale.ts scales numeric ingredient amounts by a positive portions multiplier without changing the original object.

## First test (write it red first)
2 eggs (unit 'pieces') scaled by 1.5 gives 3.

## Acceptance criteria
- [ ] scale() multiplies an optional numeric amount by a positive multiplier; the original stored object is never mutated
- [ ] amount undefined stays undefined and unscaled (for example 'to taste')
- [ ] For unit 'pieces' scale() applies rounding half up with a minimum of 1 when the original amount is greater than 0; other units use the raw numeric multiplication
- [ ] Display strings for the view are produced through formatAmount (units-scaling-01) so piece rounding is not applied twice
- [ ] Items with doesNotScale true are unchanged at every multiplier
- [ ] Any positive multiplier works, including non-multiples such as 1.523
- [ ] Exhaustive edge cases are covered in the adjacent follow-up ticket units-scaling-07 (after units-scaling-03)

## Likely files
- src/domain/scaling/scale.ts
- src/domain/scaling/scale.test.ts

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
