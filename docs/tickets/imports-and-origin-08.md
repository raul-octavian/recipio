# Link import: fetch page, read embedded data and link entry UI

Spec: ../specs/imports-and-origin.md
Depends on: imports-and-origin-07, imports-and-origin-02, imports-and-origin-13, imports-and-origin-12, observability-and-deployment-04

## Outcome
Add the flag-gated link import form and an authenticated, SSRF-guarded `import-url` Edge Function that fetches HTML and imports embedded Recipe data without AI. The no-structured-data response reserves a clean integration point for the next AI-fallback slice.

## First test (write it red first)
A literal private or loopback URL is rejected before any fetch, while a safe HTML fixture with embedded Recipe data creates one owner-only draft without incrementing the AI counter and returns `{ recipeId, method: 'structured' }`.

## Acceptance criteria
- [ ] Append a real `From a link` entry with `id: 'link'` and `flagKey: 'importLink'` to the `importMethods` registry from `imports-and-origin-13`. It is visible on `/add` only when `importLink` is true; when false it is absent from the DOM, never disabled. The actual form is `LinkImport.tsx`, not a placeholder for a future screen.
- [ ] Keep the URL validator as a pure, Vitest-tested module in `src/domain/import/urlSafety.ts`. Accept only `http:` and `https:` URLs; reject credentials in the URL, localhost and `.local` hosts, and literal private/loopback/link-local IP hosts including `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `0.0.0.0`, `::1`, `fc00::/7`, `fe80::/10` and IPv6-mapped IPv4 forms.
- [ ] Fetch through a shared helper using `AbortSignal.timeout(10_000)` and `redirect: 'manual'`. Follow at most 3 redirects and rerun the complete URL-safety check on every Location target before fetching it. Enforce a Content-Length limit and read at most 2 MB from the response stream, aborting oversized pages early.
- [ ] Require a response Content-Type containing `text/html`. Non-HTML content returns a calm unsupported-format message; fetch errors, blocked pages, timeouts and too many redirects return calm 4xx/5xx responses without internal network details or a partial draft.
- [ ] The Edge Function verifies the caller JWT with the user-scoped Supabase client and validates strict request Zod `{ url, recipeId, allowAiFallback?: false }`, with `allowAiFallback` defaulting to false. This slice never calls the model; `imports-and-origin-09` extends the explicit opt-in fallback contract.
- [ ] On a successful embedded-data parse from `imports-and-origin-07`, build exactly `origin: { type: 'url', sourceUrl: canonicalUrl, extractedText }` using the canonical fields from `imports-and-origin-02`. Insert ONE `recipe_drafts` row under the caller JWT/RLS with `owner_id` derived server-side, then return `{ recipeId, method: 'structured' }`. A test proves that the `ai-help-01` counter/model collaborator is NOT called on this path.
- [ ] When no structured data exists, return HTTP 422 with `{ code: 'NO_STRUCTURED_DATA' }` and create ZERO draft rows. Other failures create no draft and are handled through `observability-and-deployment-04` without recipe text or PII in error reports.
- [ ] `LinkImport` at `/add?method=link` has an http(s)-validated URL input, generates a fresh client `RecipeId` per submit attempt and invokes `import-url` through an injectable client. It shows `Reading page...` while pending and prevents duplicate submits.
- [ ] On success, navigate exactly to `/recipes/<id>?review=1`. On `NO_STRUCTURED_DATA`, preserve the URL, show `No recipe data was found on this page` and render the deterministic region `data-testid="link-fallback-slot"` without making an AI call; `imports-and-origin-09` fills this region. On other errors, preserve the URL input and show a calm retryable message.
- [ ] Vitest coverage includes URL safety, redirect revalidation, timeout/oversize handling, no-counter structured success, zero drafts on failure and the exact review-navigation URL.

## Likely files
- src/domain/import/urlSafety.ts
- src/domain/import/urlSafety.test.ts
- supabase/functions/import-url/index.ts
- supabase/functions/import-url/handler.ts
- supabase/functions/import-url/safeFetch.ts
- src/app/import/LinkImport.tsx
- src/app/import/LinkImport.test.tsx
- src/app/import/importMethods.ts (append link entry)
- tests/functions/import-url.test.ts

## Estimate
About 290 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
