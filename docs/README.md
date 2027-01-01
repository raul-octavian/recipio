# Planning docs

- `development-plan.md`: decisions (D1–D19), environments, pipeline, free-tier policy, milestones, risks, working agreement.
- `runbook.md`: the manual steps that only a person can do — Supabase project creation and CLI linking, Sentry org/project in the EU region and its secrets, the Cloudflare Workers static assets project and SPA fallback, the private R2 backup bucket and its lifecycle rule, backup and restore, waking a paused free-tier project, rollback and its staging rehearsal.
- `adr/`: architecture decision records. `0001-recipe-storage.md` (recipes and ingredients storage, amended 2026-12-31) and `0002-branded-id-types.md` (phantom `__brand` ID types).
- `specs/`: one spec per feature (problem, discovery, decisions, acceptance, tests, risks, slicing).
- `tickets/INDEX.md`: build order. `tickets/<feature>-NN.md`: one PR each.
- `design/`: component registry, tokens, app map, interaction rules, prompts and fixtures.
