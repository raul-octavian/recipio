# Export recipes and account data as JSON

Spec: ../specs/accounts-and-data.md
Depends on: accounts-and-data-02, drafts-and-saving-01, ingredient-catalog-01, organising-and-search-01

## Outcome
One control downloads all of the signed-in user's saved recipe data and account data as a single JSON file, assembled in the browser from an explicit, extensible table registry - no service role and no Edge Function.

## First test (write it red first)
In a Vitest test, exporting for a user with two recipes contains both of them and none of another user's rows.

## Acceptance criteria
- [ ] A single explicit per-user table registry constant (`EXPORT_TABLES` in `src/app/settings/exportTables.ts`, with a pure manifest helper in `src/domain/export/`) lists every table the export reads; it is exported and unit-tested so later milestones extend ONE list instead of scattering queries
- [ ] The registry covers the tables that exist at M4: `recipes` (content including body note fields and origin metadata), `categories`, tag data (tags live inside the recipe body, so they are included in the exported content, consistent with the spec) and `ingredients` together with the ids the recipes reference
- [ ] The extension point is documented in the code and in the registry's doc comment: the M6 tickets for `cook_log` and `personal_notes` add their table names and their export tests to this same registry, and no query is added anywhere else
- [ ] All reads run client-side with supabase-js under the signed-in user's RLS policies; no service role key and no Edge Function is used
- [ ] The JSON is assembled in the browser and downloaded through a Blob and an object URL, which is revoked after the download
- [ ] Exported recipe bodies round-trip through the recipe body schema validation from `recipe-model-02` and `recipe-model-04`
- [ ] A Vitest database test with two users proves the export contains no other user's rows, and a unit test proves the registry contents and the JSON shape

## Likely files
- src/domain/export/export.ts
- src/domain/export/export.test.ts
- src/app/settings/exportTables.ts
- src/app/settings/Export.tsx
- tests/db/export.test.ts

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
