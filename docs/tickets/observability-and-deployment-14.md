# Dependency updates and audit in CI

Spec: ../specs/observability-and-deployment.md
Depends on: foundation-02, foundation-03

## Outcome
Outdated and vulnerable dependencies are flagged automatically in CI.

## First test (write it red first)
Config only: confirm the first dependency update PR runs the full CI pipeline (lint, typecheck, Vitest unit/component tests and Vitest database tests).

## Acceptance criteria
- [x] Dependabot (or Renovate) configured in .github/dependabot.yml for weekly, grouped npm and GitHub Actions updates
- [ ] npm audit step in .github/workflows/ci.yml fails CI on high-severity vulnerabilities
- [ ] Updates open as normal PRs that must pass the full CI pipeline (including Vitest tests)

## Likely files
- .github/dependabot.yml
- .github/workflows/ci.yml

## Estimate
About 40 lines of config. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
