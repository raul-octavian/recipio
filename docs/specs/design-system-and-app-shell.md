# Design system and app shell

## Problem
The tickets describe screens but not how they connect, look, or share parts. Without a shared system every ticket invents its own buttons and pop-ups, screens drift apart, and each prompt has to re-explain the look. We solve a small owned design system, an app shell with navigation that works on phone, tablet and desktop, and the empty states. In scope: tokens, shadcn/ui primitives, shared and recipe components, Storybook and the component registry, routing and navigation, the blank-recipe scaffold, feature flags, the action registry. Out of scope: marketing pages, illustrations, a theme editor.

## Discovery
- Files: `src/styles/` (tokens, Tailwind theme), `src/components/ui/` (shadcn source we own), `src/components/` (shared and recipe components), `src/app/shell/` (routes, AppNav), `src/app/config/features.ts` (feature flags), `src/strings/en.ts`, `docs/design/`.
- Flows: all flows in `docs/design/app-map.md`.
- Views: every screen uses the shell, tokens and the registry.
- Data: none.

## Decisions
- shadcn/ui, copied into the repo and owned, on Tailwind v4. Base UI is shadcn's default engine for new projects since July 2026 and Radix is still supported; check the shadcn docs when installing. Chosen over an imported library (MUI) for a custom look and offline weight.
- Tokens first, light and dark from the start, contrast tested in Vitest.
- `docs/design/components.md` is the registry. The rule: a component must be in the registry, with a story, in the same PR. Storybook and the registry check (`design-system-and-app-shell-06`) are built **before** the primitive tickets, so every primitive can ship its story and registry entry immediately.
- One `AppNav` config renders a bottom tab bar on phones, an icon rail on tablets, a sidebar on desktop, always with the same four items: Recipes, Add, Drafts, Settings. The Drafts item navigates to `/?status=draft` and is active when `status=draft`; the Recipes item is active on `/` without `status=draft`, so the two are never active at once. The Drafts item carries no numeric badge (the pending count lives on the Home Drafts chip). The desktop sidebar shows the category tree under Recipes **and** links to "Organise" and "My ingredients" — no fifth bottom tab. On phones the Home top-bar overflow menu contains "Organise" and "My ingredients".
- Draft and recipe are one page: one route, one ID, one code chunk. Save changes state in place and never navigates or remounts. `?v=saved` swaps the displayed data in place. There is no draft route and no separate edit mode.
- One `EditSheet` is a bottom sheet on phones and a dialog on desktop. Its "Save" applies locally to the working copy only.
- The blank recipe is the real recipe screen with empty blocks and inline actions, with a status of what is still needed ("Needs: title, 1 ingredient, 1 step", which turns into the "Save recipe" action when met). See app-map.md.
- Quick-add ingredient line parsed by plain code, no AI: the pure parser in `src/domain/recipe/` returns `{amount?: number, unit?: string, name: string}`, converting typed fractions (`1/2`, `1 1/2`) into numbers immediately, defaulting `amount: 1, unit: "pinch"` for "a pinch of salt" (or explicit amount for "1 pinch salt") and omitting both `amount` and `unit` for "salt to taste", and falling back to `{ name, amount: undefined }` for unparseable text. Resolving the parsed name against the user's catalog happens in the app layer (`ingredient-catalog-04` / `recipe-editor-and-view-04`), not in the parser, which depends only on `units-scaling-01`.
- Feature flags: `src/app/config/features.ts` defines the typed flags `importText`, `importLink`, `importPhoto`, `aiHelp` and `cookLog`, read from Vite env vars (`VITE_FEATURE_IMPORT_TEXT` and so on), **default `false` for all five in the POC**, with a small exported override helper for Vitest tests. Entry points and widgets that are not built yet are hidden by these flags, never shown disabled.
- The action registry is split by layer: pure action definitions and the registry lookup types live in `src/domain/actions/`; the `run(context)` execution wiring lives in `src/app/`. There is **no global "Edit" menu action and no separate `edit` page mode** — editing happens inline on the working copy. Representative registry actions are Print, Add note, Save recipe, Discard draft, Organise, My ingredients.
- Look and feel proposal (confirm in the mock-ups): a tidy notebook, warm paper, serif titles, one accent colour, notes styled as sticky notes.

## Acceptance criteria
- [ ] Every text and background token pair passes 4.5 to 1 contrast in light and dark.
- [ ] A CI check fails when a component has no registry entry or no story.
- [ ] The nav shows the same four items as tabs on a narrow viewport and as a sidebar on a wide one; Drafts navigates to `/?status=draft` and is active exactly when `status=draft`, while Recipes is active only on `/` without it.
- [ ] The desktop sidebar includes "Organise" and "My ingredients" links under Recipes; the phone Home overflow menu includes both.
- [ ] `EditSheet` renders as a sheet below 768 px and as a dialog above.
- [ ] A blank draft shows the required items and enables Save recipe only when title, one ingredient and one step exist.
- [ ] "200 g flour" becomes amount 200, unit g, name flour; "1/2 cup milk" becomes amount 0.5, unit cup, name milk; unparseable text falls back to the name only, with `amount` undefined.
- [ ] `features.ts` exposes the five typed flags defaulting to `false` and the test override helper works in Vitest.
- [ ] An action's availability is derived from context (for example "Save recipe" is unavailable offline and while the draft is invalid), and menus and the palette read the registry only.

## Test plan
Vitest (jsdom + React Testing Library) for token contrast, the parser, the registry check, the flag helper and responsive behaviour (mocked viewport). Storybook stories double as visual references. Smoke and happy-path cases ship with each PR; exhaustive edge cases may ship in an adjacent follow-up `test:` PR. Not tested: pixel-level appearance.

## Risks and open questions
- Look and feel is unconfirmed; mock-ups (`design-system-and-app-shell-01`) decide it.
- shadcn's engine choice (Base UI or Radix) and component names change over time; pin versions.
- Bundled fonts add weight; measure after `design-system-and-app-shell-02`.
- Pure-domain versus app-layer placement is fixed: debounce timing, diff helpers and action definitions in `src/domain`; browser autosave orchestration, `localStorage`/IndexedDB backup I/O and action `run(context)` wiring in `src/app/`.

## Size and slicing
17 tickets. Each is one PR targeting under 300 lines of handwritten runtime code and never over 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded); smoke tests written red-first with Vitest, with exhaustive edge cases in adjacent follow-up test tickets where listed.

- design-system-and-app-shell-01: Mock-ups for the key screens and look-and-feel decision
- design-system-and-app-shell-02: Design tokens and Tailwind theme, light and dark
- design-system-and-app-shell-06: Storybook and the component registry check
- design-system-and-app-shell-03: shadcn/ui setup and primitives: Button, Input, Textarea, Label
- design-system-and-app-shell-16: Form primitives: Select, Checkbox and Switch
- design-system-and-app-shell-04: EditSheet and ConfirmDialog
- design-system-and-app-shell-05: Feedback components: Toast with Undo, StatusBadge, EmptyState, Chip
- design-system-and-app-shell-07: App shell: routes and AppNav
- design-system-and-app-shell-08: Page layout components
- design-system-and-app-shell-09: Quick-add ingredient parser (domain)
- design-system-and-app-shell-10: AmountUnitInput component
- design-system-and-app-shell-11: Recipe building blocks: ingredient, note and group components
- design-system-and-app-shell-17: Timing and oven components: TimingChip and OvenBadge
- design-system-and-app-shell-12: SortableList (dnd-kit) with keyboard and menu fallback
- design-system-and-app-shell-13: Action registry (domain)
- design-system-and-app-shell-14: ActionMenu: row menu, context menu and header actions
- design-system-and-app-shell-15: CommandPalette
