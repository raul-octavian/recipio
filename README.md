# Recipio

Recipio is a phone-first recipe PWA to store, view, scale and print recipes. Built first for one cook, designed so it can be sold later. Single-page app: Vite + React + TypeScript, no server rendering.

## Prerequisites

- Node 24 (npm included) and Git.
- Docker Desktop is needed for the local Supabase stack (`npx supabase start`) and `npm run test:db`. A clean clone installs, lints, typechecks and runs `npm test` without it.

## Setup

```sh
npm install
```

### Local Supabase stack (Docker — for `npm run test:db`)

```sh
npx supabase start     # starts Postgres, Auth and Storage locally and applies migrations
npm run db:reset       # optional: rebuild local DB from migrations and supabase/seed.sql
npm run db:types       # regenerate src/db/types.ts after migration changes
npm run test:db        # runs tests/db/**/*.test.ts in node against local Supabase
```

Database tests load connection keys from `npx supabase status -o env` at runtime — no `.env` file is needed.

Environment values are read in one place, `src/env.ts` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and the optional `SENTRY_DSN`). A `.env.local` is optional: the app and the tests run without one.

`SENTRY_DSN` is optional. When it is unset, Sentry is never initialised and nothing is sent; when set, Sentry runs errors-only with strict `dataCollection` limits and error events are scrubbed of emails, recipe text and recipe titles in URLs before they leave the browser. `SENTRY_AUTH_TOKEN` is CI-only (source-map upload): it is never read by the app and never exposed to the browser bundle.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Production build into `dist/` |
| `npm run lint` | ESLint over every TS/TSX/JS file |
| `npm run typecheck` | `tsc --noEmit` in strict mode |
| `npm test` | Vitest run: `domain` project (node) and `ui` project (jsdom) — no Docker needed |
| `npm run test:db` | Vitest database integration tests against local Supabase (requires `npx supabase start`) |
| `npm run db:reset` | Reset the local Docker Supabase database from migrations and `supabase/seed.sql` |
| `npm run db:types` | Regenerate `src/db/types.ts` from the running local Supabase database |

## Development hooks and CI

Husky runs **lint-staged (ESLint on staged JS/TS files) and a full lint** on every `git commit` (pre-commit), and **lint, typecheck and unit/component tests** on every `git push` (pre-push). GitHub Actions CI runs `checks` (`lint`, `typecheck` and `npm test`) and `db-tests` (local Docker Supabase started in CI, `db:reset` and `npm run test:db`) on every pull request. Database tests are never part of `npm test` so unit runs stay Docker-free.

## Layout

- `src/domain/` — pure TypeScript domain logic. No React, no DOM, no browser storage, no Supabase.
- `src/db/types.ts` — generated Supabase TypeScript types (never hand-edited; regenerate with `npm run db:types`).
- `tests/db/` — Vitest integration tests against local Docker Supabase (`npm run test:db`, node environment, real signed-in clients).
- `src/app/` - React components and app-layer orchestration.
- `src/observability/` - Sentry wrapper (`sentry.ts`) and the pure privacy scrubber (`scrub.ts`).
- `src/strings/en.ts` — every UI string in English.
- `src/env.ts` — the only module that reads `import.meta.env`.
- `src/test/setup.ts` — Vitest UI test setup (jest-dom matchers, cleanup).
- `docs/` — specs, tickets, ADRs and design docs.

## Working agreement

Read [CLAUDE.md](./CLAUDE.md) for the working agreement and [docs/tickets/INDEX.md](./docs/tickets/INDEX.md) for the ticket order.
