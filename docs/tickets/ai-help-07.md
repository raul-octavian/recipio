# Translation on import

Spec: ../specs/ai-help.md
Depends on: ai-help-01, ai-help-08, imports-and-origin-05, accounts-and-data-02

## Outcome
An imported recipe whose language differs from her profile recipe language is translated into that language on the way in, with the original text kept in the origin record and every id, number, link and order untouched.

## First test (write it red first)
Translating an English import into Romanian returns a translated draft in which every item instance id, `ingredientId` link, section `uses` array and numeric amount is identical to the source, and a source language equal to the target makes no model call at all (counter unchanged, text byte-identical).

## Acceptance criteria
- [ ] Pure helpers in `src/domain/import/translate.ts` (no Supabase, fetch or DOM import): `planTranslation(sourceDraft, targetLanguage, sourceLanguage)` returns a no-op plan when source and target match, and `assertSameStructure(source, translated)` returns a boolean and throws a clear error on any structural mismatch
- [ ] ONLY text fields are translated: title, ingredient display `name`, step `text`, body note `text`, section `title` and `text`, and ingredient group `name` (translated as a heading label only). Numeric `amount` values are never changed and never invented, and no step, ingredient or note is added, dropped or reordered
- [ ] `unit` values keep their canonical string; a unit is changed only when there is an exact unambiguous canonical equivalent, otherwise it is left exactly as imported and flagged for review. Because `name` is a display snapshot, a translated name keeps the row `ingredientId` link unchanged, so unit and density lookups still work from the stored link
- [ ] Item instance `id` values, `ingredientId` links, section `uses` arrays, section order, step order, ingredient-group order and the item count per group are IDENTICAL before and after translation, asserted by `assertSameStructure` in tests, including a test where the model drops one item and the translation is rejected
- [ ] The prompt gives every translatable item a stable index or id and the model answer is remapped by that id, not by position: a missing or unknown id rejects the translation instead of silently dropping or reordering content
- [ ] Translation runs inside the import Edge Function(s) AFTER the base extraction, only when the profile `recipe_language` (from `accounts-and-data-02`) is set AND differs from the detected source language. It is called through one shared helper `supabase/functions/_shared/translate.ts` with a clean interface, so the paste import function can call it here and the link and photo import paths can call the same helper later without changing it
- [ ] The model and key come from the `ai-help-08` decision through `Deno.env` secrets only, and each translation model call increments the `ai-help-01` counter before the call, like every other model call
- [ ] The translated result becomes the draft working copy that opens in import review on `/recipes/:id?review=1`; the origin record keeps the original text in its original language (plus `translatedFrom`, `translatedTo` and a `checked` flag) so the desktop side-by-side review shows the original RO/EN next to the translated draft - the original is never overwritten by the translation
- [ ] UI strings are never translated: the app interface stays English from `src/strings/en.ts`, and a translated draft shows the calm notice "Translated by AI from X to Y. Please check it" until she marks it checked (recorded on the origin record)
- [ ] When source language equals target language, NO model call is made: the counter is unchanged and the draft text is byte-identical to the imported text (asserted with a mocked client in a Vitest test)
- [ ] If the translation call fails or returns a structurally invalid answer, the import keeps the original text and original language, flags the draft for review, never leaves a half-translated draft, and reports the failure through the Edge Function error wrapper without recipe text or PII; the failed call is still counted
- [ ] AI edits are written in the recipe language stored on the body, even when the source text or her instruction is in another language (asserted in a prompt and parse test)

## Likely files
- src/domain/import/translate.ts
- src/domain/import/translate.test.ts
- supabase/functions/_shared/translate.ts
- supabase/functions/_shared/translate.test.ts
- src/app/recipe/TranslationNotice.tsx
- src/app/recipe/TranslationNotice.test.tsx

## Estimate
About 240 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
