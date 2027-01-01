# Husky hooks and CI

Spec: ../specs/foundation.md
Depends on: foundation-01

## Outcome
Bad commits and pushes are blocked locally by Husky, and CI on every PR runs lint, typecheck and Vitest unit/component tests only (local-Supabase database tests arrive in foundation-03).

## First test (write it red first)
Config only: prove it by staging a lint error and seeing the Husky pre-commit hook block it, then opening a PR with a failing Vitest test and seeing CI fail.

## Acceptance criteria
- [x] Husky pre-commit runs lint-staged on staged files (and lint passes before commit)
- [ ] Husky pre-push runs lint, typecheck and Vitest unit/component tests
- [ ] CI workflow runs lint, typecheck and Vitest unit/component tests on every PR only (database tests against local Supabase are added in foundation-03)
- [ ] Can be scaffolded with the setup-pre-commit skill

## Likely files
- .husky/pre-commit
- .husky/pre-push
- .github/workflows/ci.yml
- package.json

## Estimate
About 100 lines of config. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
