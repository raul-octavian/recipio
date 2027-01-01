# Change list schema and apply logic (domain)

Spec: ../specs/ai-help.md
Depends on: recipe-model-02

## Outcome
A strict scoped AI change-list type and a pure atomic apply function exist in the domain layer, together with the before/after entries the review list renders.

## First test (write it red first)
Applying a change list that contains one change outside the selected section returns `{ ok: false, error }` with nothing applied, and the input body is deep-frozen in the test so any mutation would throw.

## Acceptance criteria
- [ ] `src/domain/ai/changes.ts` is pure TypeScript plus Zod: no Supabase, fetch, DOM or browser-storage import
- [ ] The change list is a strict discriminated union on `op`, built with `.strict()` on every change object so an unknown key anywhere is rejected instead of stripped; ids parse through the `brandedUuid` helpers in `src/domain/ids.ts`, so targets are `SectionId`, `StepId` or `IngredientInstanceId` in TypeScript and plain strings on the wire. A change that targets a recipe row NEVER uses a catalog `ingredientId`: renaming an ingredient row targets the instance id
- [ ] The operation vocabulary is closed and edit-only, so the AI cannot invent content: `setRecipeTitle`, `setRecipeNote`, `setSectionTitle`, `setSectionText`, `setSectionNote`, `setStepText`, `setStepNote`, `setIngredientAmount`, `setIngredientUnit`, `setIngredientName`, `setIngredientNote`. Every op carries a narrow typed `target` (`{ kind: 'section', id }`, `{ kind: 'step', id, sectionId }` or `{ kind: 'ingredient', id }`) plus the new value. Adding or deleting ingredient rows, steps or sections is out of scope for this release; a request that cannot be expressed becomes a clarifying question instead (`ai-help-06`)
- [ ] Scope is a typed union `ChangeScope = { kind: 'section', sectionId: SectionId } | { kind: 'recipe' }`; `isWithinScope(change, scope)` and `applyScopedChanges(body, changes, scope)` enforce the same rules and refuse anything outside the scope before applying
- [ ] A section-scoped change may touch ONLY that section title and text, that section steps (step text and step note), that section own note (text plus the `important` and `doAhead` flags), and the ingredient list rows (amount, unit, display name, note text and flags). It may NOT touch another section, the recipe title or the recipe root note, servings, timings, oven, tags, category, images, origin or any id
- [ ] A recipe-scoped change may touch the same fields across every section and every ingredient row, plus the recipe title and the recipe root note; no scope may change an id, `schemaVersion`, the origin record or an image reference
- [ ] `applyChanges(body, changeList, scope)` returns a NEW recipe body object and never mutates its input (deep-freeze test); it returns the result union `{ ok: true, body, applied: BeforeAfterEntry[] } | { ok: false, error }` so a half-applied list can never escape
- [ ] Any failure - unknown target instance id (for example an ingredient id not present in the body), unknown section or step id, an out-of-scope change, or a schema failure - returns `{ ok: false, error }` with the original body unchanged and no `applied` entries: atomic, all or nothing
- [ ] `BeforeAfterEntry` is `{ label: string, before: string, after: string }` with human-readable labels such as "Dry - sugar (amount)", built by the same apply call, so `ai-help-05` renders the review list without re-deriving anything
- [ ] An amount change and the matching step-text change (for example "use 20 g less sugar" lowering the sugar amount and rewriting the step text "200 g sugar" to "180 g sugar") are two separate entries in the same list, both shown in the review and both applied together in one atomic call
- [ ] The strict Zod schemas (`aiChangeListSchema` and the per-change schemas) are exported as the single canonical definition used by the browser and by Edge Functions, so `ai-help-04` imports this module instead of keeping a second copy

## Likely files
- src/domain/ai/changes.ts
- src/domain/ai/changes.test.ts

## Estimate
About 220 lines of runtime code (declarative Zod schemas exempt from the line count). Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
