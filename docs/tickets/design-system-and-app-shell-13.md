# Action registry (domain)

Spec: ../specs/design-system-and-app-shell.md
Depends on: foundation-01, design-system-and-app-shell-05, design-system-and-app-shell-07

## Outcome
A pure domain registry defines actions and context-based availability once. The app layer resolves English labels and icon names and supplies execution handlers; there is no global Edit action.

## First test (write it red first)
In a Vitest node test, the Save recipe action is unavailable offline and available online when the draft is valid.

## Acceptance criteria
- [ ] Pure action definitions and registry lookup in src/domain/actions/registry.ts have id, labelKey, plain icon name, optional shortcut and available(context), with no React, Supabase or DOM imports
- [ ] Context covers screen, selection, online, draft state and the route, origin or feature inputs needed to determine availability
- [ ] The registry supplies the actions required by the app map, including Print, Add note, Save recipe, Discard draft, New recipe, Organise, My ingredients and context-specific source, share and delete actions; it has no global Edit action
- [ ] Save recipe is unavailable offline and while the draft is invalid, and available online when the draft is valid; offline editing actions are unavailable through available(context)
- [ ] English UI strings live in src/strings/en.ts and are resolved by the app; run(context) handlers live in src/app/actions/handlers.ts, keyed by action id, never in src/domain
- [ ] Menus, context menus and CommandPalette consume registry entries and availability only; registry tests run in the Vitest node environment

## Likely files
- src/domain/actions/registry.ts
- src/domain/actions/registry.test.ts
- src/app/actions/handlers.ts
- src/app/actions/handlers.test.ts
- src/strings/en.ts

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
