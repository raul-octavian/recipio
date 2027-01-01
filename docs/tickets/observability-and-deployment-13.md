# Restore drill

Spec: ../specs/observability-and-deployment.md
Depends on: observability-and-deployment-11

## Outcome
A data restore drill proves that an encrypted R2 backup dump (from observability-and-deployment-11) can be decrypted and restored into an isolated scratch/local database without touching production.

## First test (write it red first)
After restoring the encrypted R2 dump into a fresh local Supabase/Postgres instance, row count checks, sample queries and the app’s export validation pass on the restored database.

## Acceptance criteria
- [ ] DATA restore drill (distinct from the app/migration rollback procedure in docs/runbook.md): download the latest encrypted dump (db/<date>.sql.gz.enc) from the private Cloudflare R2 bucket created in observability-and-deployment-11 and decrypt with BACKUP_ENCRYPTION_KEY
- [ ] Restore into a clean, isolated scratch/local Supabase or Postgres instance (never overwriting production)
- [ ] Verify restored data with row counts, sample queries and the app’s export validation against the restored database
- [ ] Restore check script runnable locally, and docs/runbook.md updated with exact restore steps (including key handling) plus the drill date, dump used and time taken

## Likely files
- docs/runbook.md
- scripts/restore-check.sh

## Estimate
About 60 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
