# Approximate conversion from a supplied density

Spec: ../specs/units-scaling.md
Depends on: units-scaling-01, recipe-model-02

## Outcome
A pure domain function converts a volume amount to grams using ONLY a density number supplied by the caller, and says 'needs density' when none is valid.

## First test (write it red first)
convertVolumeToWeight(1, 'cup', 0.53) returns about 125 g marked { approximate: true }; the same call with density 0 or undefined returns a 'needs density' status and no number.

## Acceptance criteria
- [ ] convertVolumeToWeight(volumeAmount, volumeUnit, density_g_per_ml) in src/domain/units/approx.ts takes the density as a numeric parameter; there is no built-in density table and no ingredient lookup inside the function
- [ ] Returns numeric grams plus { approximate: true }; the UI renders '~' and the original amount and unit through formatAmount
- [ ] Missing, zero, negative or non-finite density returns no conversion and a 'needs density' status
- [ ] A custom or unknown volume unit is never converted (passes through unconverted)
- [ ] The function never changes the stored amount or unit (display-only result)
- [ ] Pure domain, Vitest node environment, no Supabase or React imports

## Likely files
- src/domain/units/approx.ts
- src/domain/units/approx.test.ts

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
