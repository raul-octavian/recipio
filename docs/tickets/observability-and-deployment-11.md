# Nightly production backup

Spec: ../specs/observability-and-deployment.md
Depends on: observability-and-deployment-09

## Outcome
A nightly job dumps the production database, encrypts it, and uploads it to a private Cloudflare R2 bucket with 30-day retention as the safety net for the Supabase Free tier (which has no automatic backups).

## First test (write it red first)
Config only: run the backup workflow manually and confirm an encrypted db/<date>.sql.gz.enc object appears in the private R2 bucket and a failure notifies the owner.

## Acceptance criteria
- [ ] Scheduled workflow (.github/workflows/backup.yml) dumps the production database nightly, encrypts it with BACKUP_ENCRYPTION_KEY, and uploads db/<yyyy-mm-dd>.sql.gz.enc to a private Cloudflare R2 bucket
- [ ] 30-day retention enforced via an R2 bucket lifecycle rule that deletes objects 30 days after upload
- [ ] Manual R2 bucket setup (for example recipio-backups, private, no public access), R2 API token, lifecycle rule, and secret names (R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, BACKUP_ENCRYPTION_KEY) documented in docs/runbook.md
- [ ] R2 and encryption secrets stored in GitHub Actions production environment secrets only, with BACKUP_ENCRYPTION_KEY also kept in the owner’s password manager
- [ ] Failed backup run notifies the owner through GitHub notifications
- [ ] docs/runbook.md notes that Supabase Free tier has no automatic backups (this job is the safety net) and explains how Storage files are covered (in-app export now, periodic copy job later)

## Likely files
- .github/workflows/backup.yml
- docs/runbook.md

## Estimate
About 80 lines of config and runbook updates. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
