# Development plan

Status: draft v2, 31 December 2026 (decisions confirmed in the review of 31 December 2026). Source of truth for product and technical decisions: `CONTEXT.md`, the ADRs in `docs/adr/` (`0001-recipe-storage.md`, `0002-branded-id-types.md`) and `docs/specs/` (with `docs/design/` for UI). This plan says how and in what order we build.

## 1. Goal and release shape
- **POC:** manual input only. Recipe view and editor, drafts and Save, images, categories and tags, search, scaling and units, print, offline reading, sign-in, export and delete. Milestones M0 to M4.
- **Early release:** paste text, link and photo imports, source viewer, translation, AI update. Milestone M5.
- **Cook log, QR logging and reminders:** placement is decided — Home gets the Rediscover strip and the Finish-these card, the recipe page gets the "I cooked this" button, the rate prompt and My notes, and printouts get the recipe QR. All of it is built in M6, after M5, and every M6 widget is gated behind the `cookLog` feature flag, which stays `false` until M6.
- Not in scope for now: billing and tiers, sharing, push notifications, professional kitchen features, starter ingredient packs, external ingredient lookups (USDA, Open Food Facts), nutrition values, a shared ingredient catalog.

## 2. Technical decisions
- **D1 Frontend (confirmed):** Vite + React + TypeScript strict, as a single-page app with a service worker. Why: the app sits behind a login and must work offline, so server rendering adds little. Public share pages later can be a small separate page. (Next.js was the rejected alternative.)
- **D2 Data shape in the database (ADR 0001, amended 2026-12-31):** header columns plus a jsonb `content` body validated by the shared Zod schema and typed over the generated `Json`. The body carries `schemaVersion` (body-shape version only). The compare-and-swap `version` is a real integer **column** on `recipes` and on `recipe_drafts`, not a field inside jsonb. `search_text` is a derived index column on `recipes` only, maintained by a Postgres trigger from `content`. Ingredients are a separate user-scoped table that recipes reference by catalog ID (D16).
- **D3 Drafts (confirmed):** a separate `recipe_drafts` table in the same shape with nullable body fields, `recipe_id` as primary key and no foreign key to `recipes` (the ID is generated on the client). Save is transactional in Postgres via `save_draft` for a new recipe and `save_draft_edit` for an existing recipe, updating or creating the recipe with the draft's ID and deleting the draft in one transaction. Draft and recipe are one page and one route, so Save never navigates or remounts. Updates use `WHERE version = expected` plus an atomic increment; a mismatch returns a conflict the UI shows ("Load latest" or "Overwrite with my version"), never a silent overwrite of newer data.
- **D4 Images:** shrunk in the browser (about 32 KB, 64 KB for main), stored in a private bucket under the user's ID, referenced from the content. Storage files are deleted through the Storage API, not SQL.
- **D5 AI:** Edge Functions call the model; keys are Supabase Edge Function secrets; every model output is validated against a strict schema before use. Provider and model are chosen in a dedicated pre-M5 spike ticket, `ai-help-08`, placed at the start of M5 before `ai-help-01` and before `imports-and-origin-06`. Criteria: one low-cost multimodal (vision + text) model capable of strict JSON-schema structured outputs, so one key and one client serve text import, RO/EN translation, AI update and photo import. Target cost is at most about $0.01 per text import (photo cost recorded separately). The timeboxed spike verifies the current model ID, live pricing and reliability on the owner's three real notebook pages / sample recipes, and records the choice here in D5 (and in a decision note or ADR) before any model-calling Edge Function ticket starts.
- **D6 Search:** `search_text` on `recipes` only (drafts are never searched), built from title, tags, every body `note.text` and every ingredient display `name` — mirrored by the pure `deriveSearchText` in `src/domain` and by the Postgres trigger — and searched with `unaccent` + the `simple` text-search config, so Romanian diacritics and mixed RO/EN text work ("făină" matches "faina"). Step text is **not** included. Filtering recipes by catalog ingredient ID is a separate path: GIN `jsonb_ops` index on `recipes.content` with full-path jsonb containment (`{"ingredientGroups":[{"ingredients":[{"ingredientId":"..."}]}]}`). A Romanian fixture ("făină" / "faina" and Romanian recipe text) is part of the search tests.
- **D7 Offline:** service worker caches visited recipes and the list. Editing, importing and AI are disabled offline ("Editing needs a connection"); the app is strictly read-only offline. Cook log entries queue offline (append-only, deduped by recipe + local date). The ingredient catalog snapshot is cached on the device so the picker works offline read-only.
- **D8 Passkeys:** Supabase passkey support is experimental, so email link stays the base and passkeys are an add-on, client version pinned.
- **D9 Domain code is pure:** `src/domain` has no framework, Supabase, or browser-storage/DOM imports, so it runs in the browser, in tests and in Edge Functions. Browser autosave orchestration, `localStorage`/IndexedDB backup I/O and action `run(context)` wiring live in `src/app/`.
- **D10 Testing:** Vitest for everything. Pure domain code and local-Supabase integration tests run in the Vitest node environment; UI runs in Vitest with jsdom and React Testing Library; database rules are tested with Vitest integration tests against local Supabase (two signed-in clients to prove RLS), and the `npm run test:db` script name stays. One module wraps Vite environment variables so Vitest can override them. CI runs lint, typecheck and Vitest unit/component tests from `foundation-02`; the local-Supabase database tests are added to CI and required on PRs from `foundation-03`.
- **D11 Hosting (confirmed):** the built app is static, hosted on Cloudflare **Workers static assets** with single-page-app fallback, deployed from GitHub Actions with our own workflow. (Cloudflare Pages, Netlify and Vercel were considered and rejected as alternatives.) AWS stays an option later for AI (Bedrock) but is more setup than this app needs.
- **D12 Environments:** local (Docker Supabase — the only dev database stack), staging and production, each with its own Supabase project. The free Supabase plan allows two active hosted projects, which fits staging and production exactly, so there is no hosted dev project fallback.
- **D13 Error tracking:** Sentry free Developer plan (one user, about 5,000 errors a month, checked December 2026). Errors only, no replay, no tracing, strict `dataCollection` (`userInfo`, `cookies`, `httpHeaders`, `httpBodies`, `urlQueryParams`, `stackFrameVariables` all off — replaces `sendDefaultPii: false` removed in Sentry SDK v11), recipe text, recipe titles in URLs and email addresses scrubbed, EU (Frankfurt) region chosen when the organisation is created. Source maps and release tags uploaded in CI. Offline/network connectivity errors are not sent. Canonical files: `src/observability/sentry.ts`, `src/observability/scrub.ts`, `src/observability/ErrorBoundary.tsx`.
- **D14 UI (decided: shadcn/ui):** shadcn/ui copied into the repo and owned, on Tailwind v4 (base engine per shadcn's current default; check its docs when installing). Tokens first, light and dark. `docs/design/components.md` is the component registry and every new component needs a registry entry and a Storybook story in the same PR. One `AppNav` config drives bottom tabs (phone), icon rail (tablet) and sidebar (desktop). One `EditSheet` is a bottom sheet on phones and a dialog on desktop. Screens, routes, flows and empty states are in `docs/design/app-map.md`.
- **D15 Design prompts:** `docs/design/prompts/` holds a shared brief, one card per component and one per page, with exact token values in `docs/design/tokens.json`, fixtures in `docs/design/fixtures/` and the interaction rules in `docs/design/interactions.md`. Components are generated first, reviewed with a fixed checklist, registered, and only then are pages composed from them. Same prompt to several agents, differences resolved by tightening the prompt.
- **D16 Ingredient catalog (ADR 0001, specs/ingredient-catalog.md):** user-scoped only, no language or locale, starts empty with inline create. Unlinked free-text ingredient rows are allowed at Save (`name` always required, `ingredientId` optional); QuickAdd auto-links an exact normalised match and otherwise offers "Link or create". Deferred, with no tickets in current scope: starter packs, external lookups (USDA, Open Food Facts), nutrition values, shared catalog.
- **D17 Drag and drop:** `@dnd-kit` (core and sortable) behind our own SortableList component, with keyboard and a move up or down menu as the fallback. Order is the array order in the recipe body (IDs stable). Table rows that need an order later get a rank column.
- **D18 Actions:** one action registry feeds row menus, right-click or long-press, the header Actions button and a Ctrl or Cmd+K palette (shadcn Command). Only pure action definitions and the registry lookup types live in `src/domain`; the `run(context)` execution wiring lives in `src/app/`. There is no global "Edit" action or separate edit mode — the recipe page edits its working copy in place.
- **D19 IDs (ADR 0002, 2026-12-31):** entity IDs are branded types with a phantom `__brand` key (`RecipeId`, `CatalogIngredientId`, `IngredientInstanceId`, `SectionId`, `StepId`, `ImageId`, `CategoryId`, `NoteId`, `OwnerId`; M6 may add `CookLogId`). `__brand` never exists at runtime and is never serialized into JSONB, PostgREST rows, RPC arguments or URLs. A shared `brandedUuid<B>()` Zod helper parses at the boundary and a typed mapper layer in `src/db/` converts plain wire strings to branded IDs.

## 3. Repo layout
```
src/domain/       pure logic: recipe, ids, units, scaling, draft helpers, import, print, ai
src/app/          screens, components, autosave orchestration, browser backup I/O, feature flags
src/observability/  sentry.ts, scrub.ts, ErrorBoundary.tsx
src/offline/      service worker and cache
src/db/           generated Supabase types and the typed mapper layer
supabase/         config.jsonc, migrations, seed.sql, functions
tests/db/         Vitest integration tests against local Supabase
docs/             specs, tickets, plan, adr, runbook, design
```

## 4. Environments, pipeline and Supabase setup
| Environment | What it is | Deploys |
|---|---|---|
| Local | Docker Supabase, Vite dev server | by hand |
| Staging | Hosted free Supabase project plus a staging address | automatically on merge to main |
| Production | Second hosted free Supabase project plus the real address | manual approval on a tagged commit |

**Free-tier policy (decided 2026-12-31):** stay on Supabase **Free** for personal use. Free projects can pause after about 7 days of inactivity (whether a keep-alive ping counts as activity is unverified) and have no automatic backups; the limits are 500 MB database and 1 GB Storage. This is accepted for personal use — there is no "move production to Pro before anyone relies on it" rule and no Pro-upgrade ticket at M4b. Mitigations owned by M4b: a nightly database dump, encrypted and uploaded to a **private Cloudflare R2 bucket** with a **30-day lifecycle retention rule**; a health/keep-alive job; and a restore drill. `docs/runbook.md` documents how to wake or unpause a paused project and how to restore from an R2 dump. Upgrade to Pro ($25 a month) later **only when a trigger fires**: database over 400 MB, Storage over 800 MB, or an actual pause/usage disruption to her cooking.

**Pipeline on merge to main:** lint, typecheck, Vitest unit and component tests, Vitest database tests against local Supabase, build, apply migrations to staging, deploy the app to Cloudflare Workers static assets, then run a post-deploy smoke test on staging. A failing step stops everything after it. In M0b the pipeline deploys **frontend + database migrations only — no Edge Functions yet**; Edge Function deploys arrive in `observability-and-deployment-10` in M5, together with the shared Edge Function error wrapper (`observability-and-deployment-04`, M5). Production repeats the same steps against production secrets, after a manual approval. Errors flow to Sentry tagged with the git commit as the release.

Migrations are forward-only (expand then contract). The CI migration check blocks a destructive `DROP COLUMN` / `DROP TABLE` unless the migration carries the explicit marker comment `-- approved-destructive`.

Setup on the laptop (check the current Supabase CLI docs, commands and config keys change between versions):
  1. Install Docker, Node and Git.
  2. `npm i -D supabase` and pin the version.
  3. `npx supabase init`, then `npx supabase start`. The status output lists the local URLs, keys and the mail catcher.
  4. `npx supabase db reset` rebuilds from migrations and seed.
  5. `npx supabase migration new <name>` for each schema change.
  6. `npm run test:db` runs the Vitest database tests against the running local stack.
  7. `npm run db:types` (`supabase gen types --lang typescript`, local by default in CLI 3.8.0) writes `src/db/types.ts` after each migration.
- Secrets: `.env.local` locally (never committed), GitHub Actions secrets and Environments in CI, Supabase function secrets for the AI provider key and the Sentry DSN.
- `docs/runbook.md` records every manual step (creating the Supabase projects and linking the CLI, the Sentry org/project in the EU region, the Cloudflare Workers project and its secrets, the private R2 backup bucket and its lifecycle rule, rollback and its staging rehearsal, restore from an R2 dump, unpausing a free-tier project).

## 5. Working agreement
- One ticket is one PR. Target under 300 lines of **handwritten runtime code**, hard cap 500, one testable outcome. Test files, lockfiles, generated types and declarative type/Zod/form-schema files do not count (a large cohesive form schema may exceed 500 in one PR). A ticket that grows is split into a smaller vertical slice.
- TDD with Vitest. Smoke and happy-path behaviour tests are written red-first and ship in the same PR as the implementation; exhaustive edge-case tests may ship in an immediately adjacent, explicitly indexed follow-up `test:` PR, listed directly after its parent in `INDEX.md` and named in the parent ticket. Behaviour tests, no snapshot tests.
- A different model reviews each PR than the one that wrote it.
- Lint on all files before commit (Husky pre-commit) and pre-push; CI runs lint, typecheck and Vitest unit/component tests, plus the local-Supabase database tests (required from `foundation-03`).
- If scope changes, update the spec first, then the tickets, then the code.

## 6. Milestones (sequence, not dates)
| Milestone | Tickets | Done when |
|---|---|---|
| M0 Foundations | 3 | A clean clone installs, lint, typecheck and Vitest pass, hooks and CI work, local Supabase runs and its database tests are required in CI |
| M0b Delivery pipeline and error tracking | 8 | A merge deploys the app (frontend + migrations only) to Cloudflare Workers static assets on staging, migrations apply with the destructive-change guard active, a post-deploy smoke test passes, and errors reach Sentry in the EU region with readable, scrubbed stack traces |
| M0c Design system and app shell | 9 | Mock-ups and look and feel confirmed; tokens, shadcn primitives, overlays, Storybook with the registry check, routes and adaptive navigation are in place |
| M1 Domain logic | 10 | Recipe schema, branded ID types, typed body, derived values, ingredient matching, unit conversion and scaling are fully tested |
| M2 Data and sign-in | 11 | She can sign in; recipe, draft and ingredient tables with RLS and real `version` columns exist; Save and Discard work with version checks (CAS conflict surfaced) and ingredient integrity checks |
| M3 POC core | 31 | She can type a recipe into a blank scaffold with her own ingredients, view it, keep a draft with 2-second autosave, add images, scale and switch units |
| M4 POC complete | 27 | Organise, search (unaccent + simple, Romanian text, by ingredient ID), print, offline read-only reading, export and delete, My ingredients, settings shell, passkey attempt |
| M4b Go live | 4 | Production with manual approval, encrypted nightly dump to a private R2 bucket with 30-day retention, health job, a restore drill passed — all on the Supabase Free plan |
| M5 Early release | 26 | AI provider chosen in the `ai-help-08` spike, then paste, link and photo imports with ingredient linking and same-page import review, source viewer, translation, AI update, Edge Function error reporting and deploys |
| M6 Cook log and reminders | 14 | Cook log and personal notes tables, "I cooked this", QR auto-log with Toast Undo (gated by the `cookLog` flag), Rediscover and Finish-these on Home, rate prompt, My notes — placement decided, built after M5 |

143 tickets in all.

See `docs/tickets/INDEX.md` for the exact order and dependencies. Parallel work is possible after M0: the mock-ups (design-system-and-app-shell-01) and the M1 domain tickets do not depend on Supabase.

## 7. Real-world checks, done early with her material
- Three of her multi-part recipes (dough plus filling) against the section model, before recipe-model-01 is merged.
- Three notebook pages for the photo import, before promising it.
- Five blog links she really uses for the link import and the print-PDF experiment.
- Her phone: passkey, installed PWA, offline in airplane mode, storage on iOS if relevant.
- Mock-ups of home, recipe, blank recipe, edit sheet and desktop layout (design-system-and-app-shell-01), before any screen ticket. They also settle note placement.

## 8. Main risks
| Risk | What we do |
|---|---|
| Recipe shape changes after real data | `schemaVersion` in content from day one, check real recipes first |
| Docker or local Supabase too heavy on the laptop | Docker is the only dev database stack; if it is too heavy, run fewer services and lean on the CI database tests — there is no hosted dev project, because the two free hosted projects are staging and production |
| Passkey API is experimental | Email link is the base, version pinned |
| Handwriting reading quality | Test on her pages before the image import is promised |
| Orphaned image files | Cleanup after Save and Discard, a sweep job later |
| AI cost and quality | Strict output schema, copy-only rule, action counter; provider and model chosen in the `ai-help-08` spike before any model-calling Edge Function ticket starts |
| Browser storage cleared on iOS | Test on her phone, tell her cached recipes can disappear |
| Free Supabase project pauses (about 7 days of inactivity) or loses data (no automatic backups); limits 500 MB database / 1 GB Storage | Accepted for personal use: stay on Free. Encrypted nightly dump to a private Cloudflare R2 bucket with 30-day retention, health/keep-alive job, restore drill, and a runbook procedure to wake a paused project. Upgrade to Pro ($25/month) only if the database passes 400 MB, Storage passes 800 MB, or a pause actually disrupts her cooking |
| Free Sentry quota (about 5,000 errors a month) used up by one bug | Per-session cap, ignore list, errors only, offline errors not sent |
| Recipe text or emails leaking into error reports | Scrubber with tests (including URLs, so recipe titles in URLs never reach Sentry), strict `dataCollection` (`sendDefaultPii` removed in SDK v11), EU region |
| Backup files hold users' recipes | Encrypted, private R2 bucket, never public, 30-day lifecycle expiry |
| Destructive migration losing her data | Forward-only, expand then contract; CI blocks `DROP COLUMN`/`DROP TABLE` without `-- approved-destructive` |
| Concurrent edits on two devices | Compare-and-swap on the real `version` column; a conflict pauses autosave and asks "Load latest" or "Overwrite with my version" — never a silent overwrite of newer data |

## 9. Definition of done (per ticket)
Acceptance criteria met and tested with Vitest, lint and typecheck green, reviewed by a different model, spec updated if anything changed, no files outside the ticket's scope changed, runtime-code size rule respected (or the ticket split).

## 10. AI development skills and tools
Matt Pocock's skills repository (https://github.com/mattpocock/skills) is the workflow. Install with `npx skills@latest add mattpocock/skills`, include `setup-matt-pocock-skills`, then run `/setup-matt-pocock-skills` once in the repo. It asks which issue tracker to use (GitHub, Linear or local files), the triage labels, and where docs live. Choose local files to match `docs/specs` and `docs/tickets`, or GitHub issues if you want PR links. A Claude Code plugin listing also exists (`mattpocock-skills`). Skill names have changed over time (to-prd or to-spec, to-issues or to-tickets), so use whichever your install has.

| Step | Skill | Use |
|---|---|---|
| Before each feature | `grill-with-docs` | Questions until the branches are settled, updating `CONTEXT.md` and ADRs as terms and hard decisions come up |
| Turn it into a spec | `to-spec` (or `to-prd`) | Writes `docs/specs/<feature>.md` from the conversation |
| Slice it | `to-tickets` (or `to-issues`) | Vertical slices with blocking edges, under the size rule |
| Build a ticket | `tdd` | Red, green, refactor. Smoke tests red-first with Vitest; `implement` builds from a spec with TDD |
| Review a PR | `code-review` | Two checks in parallel: house standards and fidelity to the spec. Use a different model than the author |
| Hooks | `setup-pre-commit` | Husky with lint-staged, Prettier, type check and tests (foundation-02) |
| Bugs | `diagnose` | Reproduce, minimise, hypothesise, instrument, fix, add a regression test |
| Orientation | `zoom-out`, `improve-codebase-architecture` | Only when the structure blocks a clean slice |
| Between sessions | `handoff` | Summarise the work so another agent can continue |

Also in this repo: `feature-kickoff` (used to produce these specs and tickets) and `grilling`. In the chat where this plan was written only those two were available, so the grill, spec and ticket steps followed their templates by hand.

Guardrails in the repo itself: `CLAUDE.md` (working agreement and the Agent skills block), `CONTEXT.md` (domain words), the ADRs in `docs/adr/`, `docs/runbook.md` (manual setup and recovery), Husky hooks, CI, and the review-by-a-different-model rule.

## 11. First tickets
1. foundation-01: TypeScript app shell with Vitest and ESLint.
2. recipe-model-01: core recipe schema (pure TypeScript, no Supabase needed, can start in parallel).
3. foundation-02: Husky hooks and CI (lint, typecheck, Vitest unit/component tests).
4. foundation-03: local Supabase once Docker is ready, with the first RLS database test required in CI.
5. design-system-and-app-shell-01: mock-ups, which can run in parallel with everything (Storybook and the registry check, design-system-and-app-shell-06, come before the primitive tickets).
6. observability-and-deployment-06 and -07: hosted staging project and the first automatic deploy (frontend + migrations only), so there is a live walking skeleton early. Then Sentry (-01, -03, -05, -02), following the manual Sentry setup checklist in `docs/runbook.md`.
