# Foundation: repo, tooling and Supabase dev environment

## Problem
Raul is building a recipe PWA for his wife, with the idea of selling it later. Before any feature, the project needs a repo that enforces the working agreement (small tested PRs, lint hooks, CI) and a Supabase development environment he can reset and rebuild at will. He chose Supabase for practice, so the setup should teach the workflow (local stack, migrations, generated types, database tests). In scope: repo, tooling, local Supabase, CI. Out of scope: any feature, a production environment, billing.

## Discovery
- Files: none yet (greenfield). Planned: `src/domain` (pure logic), `src/app` (UI and app-layer orchestration), `supabase/migrations`, `supabase/tests`, `supabase/functions`, `tests/db/` (database tests).
- Flows: developer flow only: clone, install, `supabase start`, `npm test`, open PR.
- Views: none.
- Data: one throwaway table to prove migrations, RLS and database tests work.
- Assumption: his new HP laptop has Node and Git (per his setup notes). Docker is needed for local Supabase and is not confirmed.

## Decisions
- Frontend (confirmed, development plan D1): Vite + React + TypeScript (strict), SPA with a service worker. Tests: Vitest with jsdom and React Testing Library for UI, Vitest in the node environment for pure domain code. One module wraps Vite's environment variables so Vitest can override them. Reason: offline-first behind a login, no server rendering needed. Public share pages (later) can be a small separate page.
- Local Supabase through the Supabase CLI with Docker. This is the only development database stack — there is no hosted dev project, because the two free hosted Supabase projects are staging and production. Migrations are plain SQL files in git. Types are generated from the local database and committed.
- All tests use Vitest. Unit tests run in jsdom or node. Database tests are Vitest integration tests (`npm run test:db`) that talk to the local Supabase stack with two signed-in clients, so RLS and the save function are tested without a second tool.
- Hooks and CI follow the AI guardrails workflow: lint on all files, Husky on pre-commit and pre-push, a different model reviews.
- CI starts with lint, typecheck and Vitest unit/component tests in `foundation-02`. The local-Supabase database tests are added to CI and **required on every PR from `foundation-03`**, once the local stack exists in CI. No spec or ticket may promise CI database tests before `foundation-03`.
- Manual environment setup steps (Supabase projects, CLI linking) are recorded in `docs/runbook.md`.

## Acceptance criteria
- [ ] `npm install && npm run lint && npm run typecheck && npm test` pass on a clean clone.
- [ ] Commits and pushes are blocked by Husky when lint fails.
- [ ] `supabase start` brings up Postgres, Auth and Storage locally; `supabase db reset` rebuilds from migrations and seed.
- [ ] A sample RLS test fails when a user reads another user's row and passes when RLS is correct.
- [ ] CI runs lint, typecheck and Vitest unit/component tests on every PR (from `foundation-02`).
- [ ] CI also runs the local-Supabase database tests and blocks a PR when they fail (from `foundation-03`).

## Test plan
Smoke tests only: one unit test in jsdom, one domain test in node, one Vitest database test against local Supabase. Exhaustive edge cases may ship in an adjacent follow-up `test:` PR, as named in the ticket. Not tested: the hooks themselves (verified by hand once).

## Risks and open questions
- Docker may not be installed or may be slow on the laptop. Resolved decision: Docker Supabase stays the only dev stack; if it is too heavy, run fewer services and lean on the CI database tests. A hosted free Supabase project as a dev environment is explicitly **not** a fallback, because it would use up one of the two free hosted projects (staging and production).
- Supabase CLI commands and config keys change between versions. Pin the CLI version in `package.json`.

## Size and slicing
3 tickets. Each is one PR targeting under 300 lines of handwritten runtime code and never over 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded); smoke tests written red-first with Vitest, with exhaustive edge cases in adjacent follow-up test tickets where listed.

- foundation-01: TypeScript app shell with Vitest and ESLint
- foundation-02: Husky hooks and CI
- foundation-03: Local Supabase with a first RLS test in Vitest
