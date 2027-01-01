# Multiples table in the layout and print defaults

Spec: ../specs/printing.md
Depends on: printing-03, printing-01, accounts-and-data-02

## Outcome
The printout shows the multiples table built by the domain builder, the print settings let her choose up to four portion columns starting from her profile defaults, and the same defaults editor is exported so the Settings "Printing" group can reuse it.

## First test (write it red first)
The default print for a profile holding multiples 1, 1.5, 2, 3 renders four quantity columns with a divider row per ingredient group, and choosing a fifth multiple is blocked with the accessible message "Choose up to 4 multiples".

## Acceptance criteria
- [ ] `PrintTable` renders the structured output of `buildMultiplesTable` inside the print sheet and follows the PrintTable card in docs/design/prompts/11-components-recipe.md: first column ingredient name with inline `note.text` (important notes marked), one right-aligned column per multiple with headers "x1", "x1.5", "x2", "x3" and a "portions" caption above the header group, hairline row borders, tabular figures.
- [ ] Each ingredient group name (Dry, Wet, any custom group) renders as a full-width divider row in body order, with its ingredient rows directly underneath in their original order.
- [ ] Print settings show the "Portions columns" control from P6: filter chips with choices 1, 1.5, 2, 3, 4 and 5, defaulting to 1, 1.5, 2, 3, applying live to the preview and to the printed columns with no reload.
- [ ] At most FOUR columns can be selected: once four are chosen the remaining chips are disabled, and trying to add a fifth leaves the selection unchanged and announces "Choose up to 4 multiples" in a polite live region (`role="status"`) that keyboard and touch users can read - the reason is never tooltip-only.
- [ ] Selecting one multiple gives a one-column print and selecting two gives exactly two quantity columns, proven by component tests for [1], [1, 2] and [1, 1.5, 2, 3].
- [ ] The initial selection comes from the profile print defaults owned by `accounts-and-data-02` (`default_print_multiples`, default {1, 1.5, 2, 3}) read through the existing typed profile helper in `src/db/profile.ts`. A "Remember as my default" option writes the choice back through that same helper; a failed write shows a plain message and the print still proceeds with the chosen columns.
- [ ] Cell markers come from the builder flags, with one tiny footnote under the table explaining them: "* Rounded to whole pieces" and "~ approximate (converted with a saved density)".
- [ ] The helper line "The recipe's own quantities are for 1 portion." appears whenever the selected multiples are not exactly [1], as in P6.
- [ ] `src/app/print/PrintDefaultsEditor.tsx` exports a reusable, self-contained default-multiples form (visible label, max four, accessible) for reuse by the Settings "Printing" group. The later settings-shell ticket `accounts-and-data-07` owns rendering it at `/settings`; this ticket declares NO dependency on that later ticket.
- [ ] Component tests cover the four default columns, the one-column case, the fifth-multiple block and its message, the profile read and write through a mocked helper, the divider rows and the footnote text.

## Likely files
- src/app/print/MultiplesTable.tsx
- src/app/print/MultiplesTable.test.tsx
- src/app/print/PortionsColumnsControl.tsx
- src/app/print/PortionsColumnsControl.test.tsx
- src/app/print/PrintDefaultsEditor.tsx
- src/app/print/PrintDefaultsEditor.test.tsx

## Estimate
About 240 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
