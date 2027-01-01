# AmountUnitInput component

Spec: ../specs/design-system-and-app-shell.md
Depends on: design-system-and-app-shell-03, design-system-and-app-shell-16, design-system-and-app-shell-09

## Outcome
AmountUnitInput edits a numeric amount and a canonical or custom unit in local form state, applying the editor unit-change rules and showing approximate-original feedback. QuickAddLine consumes the pure parser from design-system-and-app-shell-09.

## First test (write it red first)
In a Vitest component test, editing the numeric amount inside the editor removes its read-only approximate-original preview.

## Acceptance criteria
- [ ] Props use value: { amount?: number, unit?: string } and onChange emits that numeric shape, never a string amount; an optional supplied density?: number comes from the linked catalog ingredient, and approximateOf?: { amount: number, unit: string } carries the original display value
- [ ] The amount input accepts decimals and fractions such as 1/2 and 1 1/2 and converts them to numbers immediately; the unit Select offers g, kg, oz, lb, ml, l, tsp, tbsp, cup, fl oz, pieces and pinch plus a Custom... free-text entry
- [ ] Same-dimension unit changes convert the numeric amount (200 g -> kg gives 0.2); changes remain in local form state until EditSheet Save applies them to the working copy
- [ ] Cross-dimension changes use the supplied catalog density when available and show an approximate hint; without density, or to/from a custom or unknown unit, they clear amount, focus the amount input and show 'Enter the amount for the new unit'
- [ ] A read-only original amount+unit preview appears beside an approximate result inside the editor and disappears when the numeric amount is edited in that form; the parent clears approximateOf, and view/print conversions never mutate stored data
- [ ] QuickAddLine uses the parser and shows its numeric amount, unit and name; catalog linking remains in the app layer
- [ ] Amount and Unit labels, 44 px phone controls, disabled and error states are accessible; the component has light/dark Storybook stories and a registry entry in this PR and follows the AmountUnitInput and QuickAddLine cards in docs/design/prompts/11-components-recipe.md

## Likely files
- src/components/AmountUnitInput.tsx
- src/components/AmountUnitInput.test.tsx
- src/components/QuickAddLine.tsx
- src/components/amount-unit-input.stories.tsx
- docs/design/components.md

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
