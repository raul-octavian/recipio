# Units and scaling

## Problem
Her recipes are metric, other cooks use cups and pounds, and she scales recipes up and down while cooking. Converting units and scaling quantities must be dependable, work offline, and never change the saved recipe. In scope: unit conversion (exact and approximate), scaling by portions, decimal formatting, and the controls that show them. Out of scope: costing, nutrition, any change to stored data.

## Discovery
- Files: `src/domain/units/` (canonical units, exact conversion, approximate conversion from density, `formatAmount`, `convertForDisplay`), `src/domain/scaling/` (scaling engine), UI controls in `src/app/recipe/view/` (PortionsControl, UnitSwitch) and `src/components/AmountUnitInput.tsx`.
- Flows: open recipe, set number of portions or switch the display unit, view updates instantly; print runs its multiples table through the exact same pipeline; the editor converts a quantity when the user changes its unit.
- Views: recipe view (toolbar), print layout (multiples table), editor (AmountUnitInput inside an EditSheet).
- Data: density comes from the user's own ingredient (`density_g_per_ml` on the catalog row, looked up through the row's `ingredientId`). No built-in density table in the POC; starter packs and external sources are deferred with no tickets.

## Decisions
- Amounts are stored as typed: `amount?: number` (omitted when unknown) and `unit?: string` (free text as typed). Conversion and scaling are for display only and never overwrite the stored value. Reason: no silent data loss, and she can always see what she wrote.
- **Unit** is a free-text string as typed. The 12 canonical units (`g, kg, oz, lb, ml, l, tsp, tbsp, cup, fl oz, pieces, pinch`) are offered in the Select plus a custom entry. Exact and density converters act on canonical units only (QuickAdd normalises a small documented alias table of common plural/spelling forms to canonical units at parse time, so QuickAdd rows store canonical unit strings where matched); a custom or unknown unit string passes through **unconverted** for display and scaling — it is never guessed and never converted.
- Exact conversions (weight to weight, volume to volume) use an existing unit library behind our own thin wrapper. A cross-dimension request returns "needs density" from the exact converter.
- **Approximate conversions** (cups to grams) use the density saved on the linked catalog ingredient (`ingredientId` lookup in the loaded catalog), are marked approximate with a `~` sign, and show the stored amount and unit in a small read-only field beside the result (for example `~ 710 g` with "3 cups"). Without a density, or for an unlinked ingredient, the original amount only is shown with a "needs density" indicator. **Display unit switching never changes the stored amount or unit.**
- **Original-amount hint rules:** the "Original" amount label appears while the display mode is Metric or Imperial and is converting away from the stored unit, and disappears when the unit switch is set back to Original. Inside the editor, `AmountUnitInput` shows a read-only approximate-original preview, and that preview disappears once the user edits the numeric amount field in that editor form. Editing the stored quantity happens only in the editor — a display-mode or portions change never erases stored data.
- **Editor unit edit:** the EditSheet holds local form state until its "Save" applies to the working copy. Changing the unit inside the editor:
  - same dimension (g ↔ kg, ml ↔ cup): converts `amount` numerically (200 g → kg = 0.2);
  - cross-dimension with a known catalog density: converts via density and shows an approximate note in the sheet;
  - cross-dimension without a density, or to/from a custom or unknown unit: **clears `amount`** and focuses the amount input with the hint "Enter the amount for the new unit" — it never keeps 200 and shows "200 cups".
  Once saved to the draft, the new amount and unit **are** the stored value, with no stale original ghost.
- Switching units is a recipe-level display control (Original / Metric / Imperial); Metric is her default. "Original" shows the stored unit.
- Scaling is by **portions** (any positive number). Scaling multiplies the numeric `amount` by the positive portions multiplier without mutating stored data. `doesNotScale` items stay as they are. `pieces` round half up and never go below 1 when the original was greater than 0.
- Numbers inside step text are not scaled. The UI says so ("Numbers in steps are not scaled") whenever the portions value is not 1.
- **Display is decimal-only, no fraction rendering.** One pure domain function, `formatAmount(amount: number | undefined, unit?: string): string`, formats by unit category with trailing zeros stripped:
  - `pieces`: integer, rounded half up (minimum 1 when the input is greater than 0)
  - `g`, `ml`: whole number when the value is ≥ 10, one decimal when it is below 10
  - `kg`, `l`, `oz`, `lb`, `fl oz`, `tsp`, `tbsp`, `cup`, and any custom/unknown unit: up to 2 decimals
  - `amount === undefined` → `''` (the row renders name/unit sensibly and never shows "undefined").
  The input side may still accept fractions (`1/2`, `1 1/2`) and convert them to numbers at parse time, so "1/2 tsp" is typed but shown as a decimal.
- Pure functions in the domain layer (`src/domain/units/`, `src/domain/scaling/`), so they run offline and in the print table.

## Acceptance criteria
- [ ] 1 cup to ml, 1 lb to g and back give correct results within rounding.
- [ ] A weight↔volume request on the exact converter returns "needs density" rather than a number.
- [ ] Cups to grams for flour uses the linked catalog density, is marked approximate and shows the stored amount and unit beside it; an ingredient with no density, or an unlinked ingredient, shows the original amount only with a "needs density" indicator.
- [ ] Scaling 2 eggs by 1.5 gives 3; 1 egg by 0.25 gives 1; 0.5 rounds up; `doesNotScale` items are unchanged at every multiple.
- [ ] Scaling and switching the display unit do not change the stored recipe.
- [ ] Custom/unknown unit strings pass through unconverted for display and scaling.
- [ ] `formatAmount` follows the unit-category table, including `pieces` half-up with a minimum of 1 and `undefined` giving an empty string.
- [ ] The original-amount hint disappears when the unit switch is set back to Original, and the editor's approximate-original preview disappears when the numeric amount is edited in that editor form.
- [ ] Changing the unit inside the editor follows the three rules: same-dimension numeric conversion, density-based conversion marked approximate, or clearing the amount with "Enter the amount for the new unit".

## Test plan
Table-driven Vitest unit tests for conversions, `formatAmount` boundaries, rounding and flags (written red first), and component tests for the controls (UnitSwitch, PortionsControl, AmountUnitInput). Smoke and happy-path cases ship with each PR; the exhaustive conversion, unit-switch and rounding edge cases land in the adjacent follow-up ticket `units-scaling-07` (pure domain cases only — UI component tests stay in the component tickets). Not tested: the unit library's own arithmetic beyond a few spot checks.

## Risks and open questions
- Density is user-entered for now. Deferred future sources (no current tickets): USDA FoodData Central (public domain, CC0) first; Open Food Facts after a licence check (ODbL, share-alike on derived databases).
- Rounding pieces at 1.5 portions can look odd (2 eggs for 1.5). Accepted; the table marks rounded cells.
- Closed: fraction display (1/2 versus 0.5) — **decimals only** (decided 2026-12-31). The input parser accepts fractions and converts them to numbers immediately; display never renders fractions.
- "Portions" is the word used consistently in the UI control, in printing and in code (see `CONTEXT.md`); `servings` stays a separate, informational number on the recipe.

## Size and slicing
6 tickets. Each is one PR targeting under 300 lines of handwritten runtime code and never over 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded); smoke tests written red-first with Vitest, with exhaustive edge cases in adjacent follow-up test tickets where listed.

- units-scaling-01: Units and exact conversions
- units-scaling-02: Scaling engine
- units-scaling-03: Approximate conversion from a supplied density
- units-scaling-07: test: exhaustive unit conversion, formatting and scaling edge cases
- units-scaling-05: Portions control in the recipe view
- units-scaling-06: Unit switch and the original-amount field
