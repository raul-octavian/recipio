# Name normalisation and matching (domain)

Spec: ../specs/ingredient-catalog.md
Depends on: foundation-01

## Outcome
Pure domain functions in src/domain/ingredients/ normalise ingredient names and find matches in a supplied catalog list.

## First test (write it red first)
'Făină' and 'faina' normalise to the same value 'faina', so they match.

## Acceptance criteria
- [ ] normaliseName trims, collapses inner spaces, lower-cases and strips diacritics ('Făină' -> 'faina'); no language or locale dependency
- [ ] matchName returns the exact normalised name match and any alias matches from the passed-in catalog list
- [ ] Similar-name / lookalike suggestions for 'did you mean' come from a small pure Levenshtein or Damerau helper with a small threshold, compared against the supplied list
- [ ] Pure functions over a passed-in list: no network, no Supabase, no browser or DOM access; tested in the Vitest node environment

## Likely files
- src/domain/ingredients/normalise.ts
- src/domain/ingredients/match.ts
- src/domain/ingredients/ingredients.test.ts

## Estimate
About 150 lines of runtime code plus tests. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
