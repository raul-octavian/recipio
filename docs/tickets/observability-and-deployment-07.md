# Deploy the app to staging on merge

Spec: ../specs/observability-and-deployment.md
Depends on: foundation-01, foundation-02

## Outcome
Every merge to main builds the app, deploys it to Cloudflare Workers static assets staging, and passes a post-deploy smoke test.

## First test (write it red first)
Config only: merge a visible change to main, confirm it is live at the Cloudflare Workers staging URL (including a hard refresh on a deep link), and confirm the post-deploy smoke test passes.

## Acceptance criteria
- [ ] GitHub Actions workflow builds the app and deploys dist/ to Cloudflare Workers static assets using wrangler (not Cloudflare Pages, Netlify or Vercel)
- [ ] SPA fallback configured so deep links (such as /recipes/:id) serve /index.html instead of returning 404 on refresh
- [ ] CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID stored in GitHub Actions secrets only
- [ ] Deploys to staging only after lint, typecheck and Vitest tests pass
- [ ] Post-deploy smoke test runs against the staging URL after deploy and fails the workflow if the app shell / expected URL does not return HTTP 200
- [ ] Manual Cloudflare Workers static assets setup, secrets and rollback steps recorded in docs/runbook.md

## Likely files
- .github/workflows/deploy-staging.yml
- scripts/smoke-test.ts
- wrangler.jsonc
- docs/runbook.md

## Estimate
About 80 lines of config and smoke script. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
