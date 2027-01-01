# Tag normalization and suggestions (domain)

Spec: ../specs/organising-and-search.md
Depends on: foundation-01

## Outcome
Pure domain helpers canonicalise tags and rank suggestions from existing saved-recipe tag data, so recipe tags and Home filters use the same lowercase representation.

## First test (write it red first)
normalizeTag(`  Italian  `) returns `italian`, and typing `Ital` against existing tag data returns the existing `italian` rather than a second casing variant.

## Acceptance criteria
- [ ] normalizeTag trims surrounding whitespace, collapses internal whitespace to one space and lowercases. It does not strip Romanian diacritics; blank input is ignored when producing a tag list.
- [ ] Tag lists contain canonical lowercase strings with no duplicates after normalisation; first-seen order is retained and input arrays are not mutated.
- [ ] suggestTags accepts a query, existing tag usage data and the recipe's assigned tags. It returns only existing canonical tags matching by case-insensitive prefix or substring, excludes already assigned tags case-insensitively, and never invents a suggestion from nothing.
- [ ] Suggestions are ranked by usage count descending and then alphabetically, deterministically. Typing `Italian` suggests the existing `italian`; an already assigned `italian` is not suggested again.
- [ ] English example tag fixtures include `italian` and `no-bake` for consistent UI/domain tests. They are examples, not automatically assigned defaults and not a separate tags SQL table.
- [ ] All helpers in src/domain/organising/tags.ts are pure TypeScript with no React, Supabase, browser-storage or DOM imports; table-driven Vitest node tests cover case, spacing, blank/duplicate input, prefix/substring, ranking and exclusion.

## Likely files
- src/domain/organising/tags.ts
- src/domain/organising/tags.test.ts

## Estimate
About 120 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
