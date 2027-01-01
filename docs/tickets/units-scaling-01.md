# Units and exact conversions

Spec: ../specs/units-scaling.md
Depends on: foundation-01

## Outcome
Pure domain code in src/domain/units/ defines the canonical units, exact same-dimension conversions behind a thin wrapper around a unit library, and the decimal-only amount formatter formatAmount.

## First test (write it red first)
In a Vitest node test, 1 cup converts to about 236.6 ml and formatAmount(0.5, 'tsp') returns '0.5'.

## Acceptance criteria
- [ ] The 12 canonical units are supported: g, kg, oz, lb, ml, l, tsp, tbsp, cup, fl oz, pieces, pinch
- [ ] Unknown or custom unit strings pass through unconverted (never throw, never guessed)
- [ ] Exact weight-to-weight and volume-to-volume conversions sit behind a thin wrapper around the chosen unit library so the library can be swapped
- [ ] A weight-to-volume request returns a 'needs density' status from the exact converter instead of a number
- [ ] formatAmount(amount: number | undefined, unit?: string): string is exported from src/domain/units/format.ts (or formatAmount.ts) for reuse by units-scaling-02 and the print tickets, decimals only, following this contract table:
- [ ] pieces: integer, rounded half up, minimum 1 when the input is greater than 0
- [ ] g and ml: whole number when the value is >= 10, 1 decimal when below 10
- [ ] kg, l, oz, lb, fl oz, tsp, tbsp, cup and custom/unknown units: up to 2 decimals with trailing zeros stripped
- [ ] amount undefined gives '' (empty string), never 'undefined'
- [ ] Pure domain: no React, Supabase or browser imports; tested in the Vitest node environment

## Likely files
- src/domain/units/units.ts
- src/domain/units/convert.ts
- src/domain/units/format.ts
- src/domain/units/convert.test.ts
- src/domain/units/format.test.ts

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
