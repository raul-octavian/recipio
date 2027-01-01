# App shell: routes and AppNav

Spec: ../specs/design-system-and-app-shell.md
Depends on: design-system-and-app-shell-04, design-system-and-app-shell-05, foundation-01

## Outcome
The app has the agreed routes, typed feature flags and navigation that adapts to phone, tablet and desktop from one four-item config. Screen content stays as thin placeholders for later tickets.

## First test (write it red first)
A Vitest component test fails until a narrow viewport shows four tabs and /?status=draft marks Drafts active but not Recipes.

## Acceptance criteria
- [ ] Routes exactly match docs/design/app-map.md, including /organise/ingredients and placeholder screens; /recipes/:id keeps working-copy, draft, ?v=saved and ?review=1 states in one route and code chunk, with no separate draft or import-review route
- [ ] One AppNav config has four items: Recipes '/', Add '/add', Drafts '/?status=draft' and Settings '/settings'; it renders bottom tabs below 768 px, a tablet icon rail from 768 px up to but not including 1024 px and a desktop sidebar from 1024 px (min-width: 1024px, Tailwind lg)
- [ ] Active state uses pathname and query: Recipes is active on '/' without status=draft, Drafts is active on '/?status=draft', and the two are never active together; Drafts has no numeric badge count
- [ ] The desktop sidebar has a category-tree slot under Recipes plus Organise (/organise) and My ingredients (/organise/ingredients) links
- [ ] The '/' shortcut focuses search and 'n' navigates to '/add', without intercepting typing in editable fields
- [ ] Offline badge and calm error screen slots use the shared components; screen implementations remain in their owning tickets
- [ ] src/app/config/features.ts exports typed importText, importLink, importPhoto, aiHelp and cookLog flags, read through the existing env module from VITE_FEATURE_IMPORT_TEXT, VITE_FEATURE_IMPORT_LINK, VITE_FEATURE_IMPORT_PHOTO, VITE_FEATURE_AI_HELP and VITE_FEATURE_COOK_LOG; all default false, and an exported pure override helper supports Vitest tests
- [ ] The /add placeholder renders flag-filtered option slots: Type it in is visible, while Paste text, From a link and From a photo are hidden when their flags are false
- [ ] Vitest component tests cover the responsive nav and exclusive Recipes/Drafts active state; feature-flag tests prove all five defaults are false and the override helper works
- [ ] AppNav follows its card in docs/design/prompts/10-components-shared.md and has light/dark Storybook stories and a registry entry in this PR

## Likely files
- src/app/shell/routes.tsx
- src/app/shell/AppNav.tsx
- src/app/shell/AppNav.test.tsx
- src/app/shell/AppNav.stories.tsx
- src/app/config/features.ts
- src/app/config/features.test.ts
- docs/design/components.md

## Estimate
About 280 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
