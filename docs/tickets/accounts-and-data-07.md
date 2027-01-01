# Settings screen shell and P9 section composition

Spec: ../specs/accounts-and-data.md
Depends on: accounts-and-data-02, accounts-and-data-03, accounts-and-data-04, accounts-and-data-06, design-system-and-app-shell-04, accounts-and-data-05, printing-04

## Outcome
`/settings` renders the real settings screen, built from the grouped-list P9 sections in `docs/design/prompts/20-pages.md`. It replaces the placeholder route from `design-system-and-app-shell-07` and composes the account, printing, sign-in and data controls delivered by the earlier accounts tickets.

## First test (write it red first)
In a Vitest component test, `/settings` renders the labelled groups in P9 order, and the route mapping test shows `/settings` renders `SettingsPage` instead of the app-shell placeholder.

## Acceptance criteria
- [ ] `src/app/settings/SettingsPage.tsx` renders the P9 grouped-list layout with five labelled groups in P9 order: "Profile", "Printing", "Sign-in", "AI" and "Your data"
- [ ] "Profile" shows the account name and email plus the plan information from `profiles` and the recipe language setting from `accounts-and-data-02`, labelled "Recipe language (used for imports and AI translation only)"; the interface itself stays English
- [ ] "Printing" renders the exported PrintDefaultsEditor component from `src/app/print/PrintDefaultsEditor.tsx` (owned by printing-04) bound to the profile print-default fields from `accounts-and-data-02`: default values 1, 1.5, 2, 3, at most four selected multiples, persisted to the profile
- [ ] "Sign-in" renders the exported `PasskeysPanel` from `accounts-and-data-03`
- [ ] "AI" is a group container with a counter slot: in M4 it renders nothing inside the group and the group is hidden while the `aiHelp` feature flag is false or the slot is empty, so `ai-help-02` plugs its counter into this slot in M5; this ticket declares NO dependency on `ai-help-02`
- [ ] "Your data" renders the export controls from `accounts-and-data-04`, the image archive control from `accounts-and-data-05`, and `DeleteAccount` from `accounts-and-data-06`
- [ ] A group whose component or feature flag is not available is not rendered at all; component tests cover the group order, the hidden AI group, the printing multiples editor persisting to the profile, and the presence of the Your data actions
- [ ] The `/settings` route element is swapped from the app-shell placeholder to `SettingsPage` through a small route wiring change kept well inside the runtime cap, and a route mapping test asserts that `/settings` renders `SettingsPage` rather than the placeholder from `design-system-and-app-shell-07`

## Likely files
- src/app/settings/SettingsPage.tsx
- src/app/settings/SettingsPage.test.tsx
- src/app/shell/routes.tsx
- src/app/shell/routes.test.tsx

## Estimate
About 210 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
