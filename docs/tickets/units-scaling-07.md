# test: exhaustive unit conversion, formatting and scaling edge cases

Spec: ../specs/units-scaling.md
Depends on: units-scaling-03

## Outcome
Pure domain edge-case tests (test-only PR, about 0 runtime lines) complementing the smoke tests shipped in units-scaling-01, units-scaling-02 and units-scaling-03. UI component tests stay in their component tickets.

## First test (write it red first)
A Vitest node test proves the formatAmount boundary for grams and ml: 9.94 formats as '9.9' and 10 formats as '10'.

## Acceptance criteria
- [ ] formatAmount boundary values: g/ml 9.94 versus 10 (1 decimal below 10, whole from 10), pieces 0.4 -> minimum 1 and half-up ties (0.5 rounds up), kg/l and other canonical units up to 2 decimals with trailing zeros stripped, undefined amount -> empty string, custom unit capped at 2 decimals
- [ ] Numeric amounts coming from typed fractions (for example 0.5, 1.5) scale cleanly and format as decimals (fraction input parsing itself belongs to design-system-and-app-shell-09 and is not retested here)
- [ ] Non-multiple multipliers such as 1.523 scale exactly as specified for non-piece units; pieces still round half up with a minimum of 1
- [ ] doesNotScale items are unchanged at every multiplier, including fractional and large multipliers
- [ ] Cross-dimension (weight to volume and volume to weight) through the exact converter returns 'needs density'
- [ ] Custom or unknown unit strings are never converted by the exact converter, the density converter or the scaling engine
- [ ] The input recipe object is deep-frozen in the tests and scaling or converting never mutates it (no throw, no change)
- [ ] All tests are Vitest node-environment tests with no runtime code added

## Likely files
- src/domain/units/units.edge.test.ts
- src/domain/scaling/scale.edge.test.ts

## Estimate
About 0 runtime lines (test-only PR, roughly 200-300 test lines). Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
