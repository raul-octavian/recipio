# Link: AI fallback from page text

Spec: ../specs/imports-and-origin.md
Depends on: imports-and-origin-08, imports-and-origin-05, ai-help-01, ai-help-07

## Outcome
Extend the link flow with an explicit, user-triggered AI fallback for pages that have no embedded Recipe data. It extracts readable page text, uses the shared extraction contract, records every model attempt and saves only the extracted recipe summary with the source URL.

## First test (write it red first)
For a fetched page without structured data, `allowAiFallback: true` with a mocked valid model answer creates one draft and increments the extraction counter exactly once; with the default false value, neither the model nor the counter is called and no draft is created.

## Acceptance criteria
- [ ] Extend `import-url` from `imports-and-origin-08` so embedded Recipe data is still attempted first. Only after `NO_STRUCTURED_DATA` and an explicit `allowAiFallback: true` request does the AI path run; the default remains false, so ordinary link import never silently spends AI actions.
- [ ] In the `NO_STRUCTURED_DATA` region from `imports-and-origin-08`, replace the empty slot content with the explicit button `Read page text with AI (uses 1 AI action)`. Clicking it, and only it, resubmits with `allowAiFallback: true`; structured success still navigates directly to review without this button.
- [ ] Add the pure helper `extractReadableText(html)`. It strips `script`, `style`, `svg`, `noscript`, `nav`, `footer` and `header`, prefers `<article>` or main content blocks when present, decodes entities, collapses whitespace and truncates to `MAX_PAGE_TEXT_CHARS = 30_000`. Pure fixture tests prove that navigation/cookie-banner noise is removed and recipe text is preserved.
- [ ] Use the strict extraction schema and `mapExtractionToDraft` from `imports-and-origin-05`, plus the provider/model secrets recorded by `ai-help-08`. The prompt copies only the supplied page text, uses null/omitted fields for anything absent and never invents recipe content.
- [ ] Increment the `ai-help-01` counter BEFORE every extraction model attempt. The structured JSON-LD path increments zero times. With no separate translation required, AI extraction increments exactly once on first-try success and exactly twice when the single permitted schema-repair retry is used; mocked tests assert these counts. Any required translation call is counted separately by `ai-help-07`.
- [ ] When the profile recipe language differs from the detected source language, use `supabase/functions/_shared/translate.ts` from `ai-help-07`. Preserve IDs, numbers, order and the source-language original according to that contract.
- [ ] Save one owner-only draft under RLS with canonical origin `{ type: 'url', sourceUrl, extractedText }`. `extractedText` is a readable summary constructed from the extracted recipe fields, not raw HTML, navigation text or a full third-party article; a test asserts this even when translation changes the draft language. Return `{ recipeId, method: 'ai' }` and navigate to `/recipes/<recipeId>?review=1`.
- [ ] If fetch, extraction, validation or persistence fails, create no draft, keep the entered URL intact and show a calm retryable message with no technical details. The existing error wrapper scrubs recipe text and page content from reports.

## Likely files
- src/domain/import/readableText.ts
- src/domain/import/readableText.test.ts
- supabase/functions/import-url/handler.ts
- supabase/functions/import-url/ai.ts
- tests/functions/import-url-ai.test.ts
- src/app/import/LinkImport.tsx
- src/app/import/LinkImport.aiFallback.test.tsx
- src/strings/en.ts

## Estimate
About 260 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
