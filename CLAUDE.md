# Recipe Book

Phone-first PWA to store, view, scale and print recipes. Built first for one cook, designed so it can be sold later.

## Agent skills
- Issue tracker: local markdown. Specs in `docs/specs/<feature-slug>.md`, tickets in `docs/tickets/<feature-slug>-NN.md`, order in `docs/tickets/INDEX.md`.
- Domain language: `CONTEXT.md`. Use those words exactly.
- Plan and decisions: `docs/development-plan.md`.
- Source of truth for product and technical decisions: `CONTEXT.md`, the ADRs in `docs/adr/` (`0001-recipe-storage.md`, `0002-branded-id-types.md`), `docs/specs/`, and `docs/design/` for UI.

## Stack (confirmed)
- Vite + React + TypeScript (strict) single-page app with a service worker. No server rendering.
- Supabase for auth, Postgres and Storage. Local development database is Docker Supabase only.
- Hosting: Cloudflare **Workers static assets** with SPA fallback, deployed from GitHub Actions. (Cloudflare Pages / Netlify / Vercel were rejected as alternatives, not as parallel options.)
- Drafts live in a separate `recipe_drafts` table (nullable body fields, `recipe_id` primary key, no foreign key to `recipes`) and are promoted by a transactional `save_draft` Postgres function.
- Tests: Vitest everywhere (one runner for unit, UI and database tests). UI tests use `vitest` + jsdom + React Testing Library; pure domain and local-Supabase integration tests use the Vitest node environment. The `npm run test:db` script name stays.

## Working agreement
- One ticket = one PR. Target under 300 lines of **handwritten runtime code** per PR, hard cap 500, one testable outcome. Excluded from the count: test files, lockfiles, generated types, and declarative type/Zod/form-schema files (a large cohesive form schema may exceed 500 in one PR). If it grows, split it into a smaller vertical slice before continuing.
- Smoke and happy-path behaviour tests are written red-first with Vitest and ship in the same PR as the implementation. Exhaustive edge-case tests may ship in an immediately adjacent, explicitly indexed follow-up `test:` PR, listed directly after its parent in `docs/tickets/INDEX.md` and named in the parent ticket's body. No snapshot tests for behaviour.
- Database behaviour is tested with Vitest integration tests against local Supabase (`npm run test:db`), using two signed-in clients to prove RLS. These database tests run in CI and are required on every PR from `foundation-03` onwards.
- Domain code in `src/domain` is pure TypeScript: no React/framework imports, no Supabase imports, no browser storage or DOM access. Pure schema, parsers, `formatAmount`, conversion/scaling, debounce-timing/diff helpers and action definitions/registry types live in `src/domain`. Browser autosave orchestration, `localStorage`/IndexedDB backup I/O and action `run(context)` execution wiring live in `src/app/`.
- Entity IDs are branded types (`RecipeId`, `CatalogIngredientId`, `IngredientInstanceId`, `SectionId`, `StepId`, `ImageId`, `CategoryId`, `NoteId`, `OwnerId`) defined in `src/domain/ids.ts` with a phantom `__brand` key. `__brand` never exists at runtime and is never serialized. See `docs/adr/0002-branded-id-types.md`.
- A different model reviews each PR than the one that wrote it.
- Skills (Matt Pocock's set, run /setup-matt-pocock-skills once): grill-with-docs before each feature, to-spec then to-tickets, tdd per ticket, code-review per PR, diagnose for bugs, zoom-out when lost. Skill names change over time; use whichever is installed.
- Lint runs on all files before commit (Husky pre-commit) and on pre-push. CI runs lint, typecheck and Vitest tests from `foundation-02`; CI also runs the local-Supabase database tests from `foundation-03`.
- If scope changes, update the spec first, then the tickets, then the code.
- UI: use components from `docs/design/components.md` and tokens from `docs/design/tokens.md`. Never use raw colours or pixel sizes. A new component needs a registry entry and a Storybook story in the same PR. Screens and flows: `docs/design/app-map.md`. Interaction rules: `docs/design/interactions.md`. Exact values: `docs/design/tokens.json`. Design prompts and sample data: `docs/design/prompts/`, `docs/design/fixtures/`.
- UI text is English and lives in one module (`src/strings/en.ts`) so translating later is mechanical. The recipe language setting is for imports and AI translation only. Default category names are English; recipes themselves may be Romanian.
- Menus, context menus and the command palette read the action registry; never hard-code menu items. There is no separate "Edit" menu action or "edit" page mode: `/recipes/:id` edits the working copy in place.
- Features that are not built yet are hidden behind typed feature flags in `src/app/config/features.ts` (`importText`, `importLink`, `importPhoto`, `aiHelp`, `cookLog`, all `false` in the POC), never shown disabled.
- Secrets never go in the repo: `.env.local` locally, GitHub Actions secrets and Environments in CI, Supabase function secrets for Edge Function keys. Sentry events must never contain recipe text, recipe titles in URLs, or email addresses (strict `dataCollection` with `userInfo`, `cookies`, `httpHeaders`, `httpBodies`, `urlQueryParams` and `stackFrameVariables` all disabled, plus scrubber tested).
- Manual environment setup (Supabase projects, Sentry, Cloudflare, R2, rollback, restore) is recorded in `docs/runbook.md`. Do not invent new setup steps outside it.
- Config and pipeline tickets (no logic) are proven by running them on a throwaway branch, and by a deliberate failure.
- Migrations are forward-only (expand then contract). A destructive `DROP COLUMN`/`DROP TABLE` is blocked in CI unless the migration carries an explicit `-- approved-destructive` marker comment.
- AI never fills gaps from its own head. It copies what is there and flags what is missing.
