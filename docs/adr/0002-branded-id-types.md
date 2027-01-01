# ADR 0002: Branded ID types (`__brand`)

Status: accepted (2026-12-31)

## Context
Every recipe body carries several kinds of identifier: the recipe itself, a catalog ingredient, an ingredient instance inside one recipe, a section, a step, an image, a category, a note, and the owning user. They are all `string`/UUID values, so plain `string` types let a catalog `ingredientId` be passed where an ingredient instance `id` is expected, or a `StepId` where a `SectionId` is required. The domain language in `CONTEXT.md` insists these are different things; the type system should say so too.

## Decision
- IDs are **branded (nominal) types** with a phantom `__brand` key:
  ```ts
  type Brand<T, B extends string> = T & { readonly __brand: B }
  type ID<B extends string> = Brand<string, B>
  ```
- `__brand` is a **phantom type only**. It never exists at runtime and is **never serialized** into JSONB, PostgREST rows, RPC arguments or URLs — those all carry plain strings/UUIDs. JSON on disk and in Postgres stays plain strings.
- A shared Zod helper `brandedUuid<B extends string>()` wraps `z.string().uuid()` so `z.infer` of a branded field is `ID<B>`. Implement it with a `.transform`/typed helper at the parse boundary; do **not** rely on Zod's built-in `.brand()` symbol, because our brand key is the string literal `'__brand'` via intersection. Never scatter `as` casts across UI or domain code.
- Nine core branded types live in `src/domain/ids.ts`; M6 may add `CookLogId` the same way:
  - `RecipeId` (also `recipe_drafts.recipe_id` and the draft key)
  - `CatalogIngredientId` (`ingredients.id`, and the body field `ingredientId`)
  - `IngredientInstanceId` (body ingredient row `id`, and the items of a section's `uses`)
  - `SectionId`, `StepId`, `ImageId`, `CategoryId`, `NoteId`
  - `OwnerId` (`owner_id` / the auth user id)
- Named factories wrap `crypto.randomUUID()`: `newRecipeId()`, `newIngredientInstanceId()`, `newSectionId()`, `newStepId()`, `newImageId()`, `newCategoryId()`, `newNoteId()`. They are the only place a new ID is minted in app code.
- A single **typed mapper layer in `src/db/`** converts between plain `string` DB/JSON wire values and branded TypeScript IDs. Zod body schemas output branded types on parse. Reading a body validates and brands; writing a body maps brands back to plain strings.

## Consequences
- Mixing a catalog `ingredientId` with an instance `id`, or a `SectionId` with a `StepId`, becomes a compile error rather than a silent bug in a recipe body.
- `src/domain/ids.ts` and the `brandedUuid` helper are created in `recipe-model-02` / `recipe-model-04`; the ingredient and draft tickets reference them instead of re-declaring types.
- Serialization code must go through the `src/db/` mapper layer. Any `as RecipeId`-style cast outside that layer (and outside tests) is a review finding.
- Runtime behaviour is unchanged: the brand costs nothing at runtime and nothing on the wire, so stored recipes, drafts, exports and URLs look exactly as before.
- See `CONTEXT.md` (Domain language, "Branded ID") and `docs/development-plan.md` D19.
