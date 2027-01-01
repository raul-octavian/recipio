# Link: read embedded recipe data (domain, fixtures)

Spec: ../specs/imports-and-origin.md
Depends on: imports-and-origin-01, imports-and-origin-02, design-system-and-app-shell-09

## Outcome
Parse schema.org Recipe JSON-LD from HTML into the normal draft shape with pure code, including the canonical URL origin and readable extracted text, without making an AI model call.

## First test (write it red first)
A small sanitised HTML fixture containing a `@graph` Recipe with a `HowToSection` and `recipeIngredient: '200 g flour'` maps to a draft with numeric amount 200, unit g and name flour, plus `origin: { type: 'url', sourceUrl, extractedText }`; no model module is called.

## Acceptance criteria
- [ ] `src/domain/import/jsonLd.ts` exports the pure function `parseRecipeFromHtml(html: string, sourceUrl: string): { ok: true, draft: DraftRecipeBody } | { ok: false, reason: 'NO_STRUCTURED_DATA' }`. The success body uses the canonical origin from `imports-and-origin-02` and contains `sourceUrl` plus a clean readable `extractedText` summary built from the extracted recipe fields.
- [ ] Use `linkedom` as the one small pure-JS HTML parser dependency. Add it through the package manager when implementing this ticket and record that dependency addition in the implementation PR.
- [ ] Inspect every `<script type="application/ld+json">` block and handle a single JSON object, an array of objects and `@graph` arrays, including `@type` as either a string or an array containing `Recipe`. Malformed JSON in one block is skipped safely so a later valid block can still be used.
- [ ] Mapping is deterministic pure code with no model call and no AI-module import. `recipeIngredient` strings are cleaned and parsed with the shared quick-add parser from `design-system-and-app-shell-09`; copied numeric amount, unit and display name are retained, and catalog `ingredientId` is omitted at this domain boundary for later review linking.
- [ ] `recipeYield` yields numeric servings when a clear numeric value is present, such as `12 servings -> 12`; otherwise servings is omitted. ISO-8601 `prepTime` and `cookTime` such as `PT30M` and `PT1H15M` map to timings `[{ label: 'Prep', minutes: 30 }, { label: 'Cook', minutes: 75 }]` and their supplied durations sum to a derived total of 105 without inventing missing durations.
- [ ] `recipeInstructions` supports string arrays, `HowToStep` objects with text and `HowToSection` objects mapped to titled sections with their steps. HTML tags and entities in instruction text are converted to readable plain text while preserving recipe wording and order.
- [ ] The `image` value is parsed whether it is a string, an object with `url` or an array. Valid http(s) image URLs are retained as plain source-image reference lines in the readable `extractedText` summary when present, so the original reference is not silently lost. No image is downloaded into private Storage or automatically added as a private recipe-image record; the saved URL origin remains exactly the canonical `sourceUrl` and `extractedText` shape.
- [ ] When a valid Recipe node exists, map whatever valid fields are present: missing name, ingredients, amounts or steps remain absent/empty for import review rather than being invented. Return `NO_STRUCTURED_DATA` only when no usable Recipe node exists at all, and never invent ingredients or instructions.
- [ ] Keep 3 to 5 minimal sanitised HTML/JSON-LD fixtures under `src/domain/import/fixtures/`, covering single-object, array, `@graph` and `HowToSection` patterns plus a malformed block followed by valid data. They are small schema.org pattern snippets, not full copyrighted article HTML.

## Likely files
- src/domain/import/jsonLd.ts
- src/domain/import/jsonLd.test.ts
- src/domain/import/fixtures/*.html
- package.json (linkedom dependency when implemented)

## Estimate
About 240 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
