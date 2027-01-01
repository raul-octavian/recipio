# Print-to-PDF experiment

Spec: ../specs/imports-and-origin.md
Depends on: imports-and-origin-08

## Outcome
Run a timeboxed, measurable experiment to learn whether a same-origin print view or PDF gives cleaner recipe extraction than raw-page AI text on five real owner-approved blogs. The core M5 import flow remains independent and any new route is off by default.

## First test (write it red first)
A Vitest node test for `findPrintViewCandidate` selects an explicit same-origin print link or PDF alternate from a fixture, rejects javascript/data/cross-origin candidates, and does not guess a fallback unless explicitly enabled. No live network request is made in CI.

## Acceptance criteria
- [ ] Add the pure helper `findPrintViewCandidate(html: string, pageUrl: string): string | null` in `src/domain/import/printView.ts`. Look first for an explicit `<a href>` with a print hint in href/rel/aria-label or `<link rel="alternate" type="application/pdf">`.
- [ ] Resolve each candidate with `new URL(candidate, pageUrl)` and validate it through the URL-safety helper from `imports-and-origin-08`. Accept only http(s) same-origin candidates relative to `pageUrl`; reject `javascript:`, `data:`, credentials and cross-origin hosts.
- [ ] An optional `fallbackGuess` may produce at most one deterministic same-origin candidate such as `/print` appended to the recipe path. It defaults to false, so there is no blind guessing; unit tests cover explicit matches, rejection and opt-in fallback.
- [ ] Move or extract the SSRF-guarded fetch helper used by `import-url` into `supabase/functions/_shared/safeFetch.ts` and update `import-url` to import that single implementation. The existing redirect, timeout and size-limit regression tests still pass, so the experiment cannot introduce a second SSRF policy.
- [ ] Provide the dev-only `scripts/evaluate-print-pdf.ts` script for manual execution, never CI. It reads up to five owner-approved real blog URLs from a local environment list rather than committing personal URLs, reuses the safe-fetch helper and records whether a print URL is reachable, whether Content-Type is PDF or HTML print view, whether recipe text is cleanly extractable and whether the layout has less navigation noise.
- [ ] For PDF responses, put text extraction behind a small `PdfTextExtractor` adapter with a fake-extractor unit test. The implementation may choose a small pure-JS library such as `unpdf` or `pdfjs-serverless`, but this experiment only compares clean text and adds no new draft pipeline.
- [ ] Record the sanitised five-blog comparison table, including JSON-LD versus print-view/PDF quality and the pass count, in `docs/notes/print-pdf-experiment.md`, and update the Decisions line in `docs/specs/imports-and-origin.md` to link the result and state the outcome without personal recipe text or URLs.
- [ ] The decision rule is explicit: ship an automatic print/PDF path only if a clean print view works for at least 4 of the 5 real links AND is integrated behind the `importLink` flag. Otherwise leave the experiment unused/off by default and keep the JSON-LD -> explicit user-opt-in AI fallback flow. Any enablement is a manual decision, and M5 core flows never depend on this experiment.

## Likely files
- src/domain/import/printView.ts
- src/domain/import/printView.test.ts
- src/domain/import/fixtures/print-views/*.html
- supabase/functions/_shared/safeFetch.ts
- supabase/functions/import-url/handler.ts (shared-helper import)
- scripts/evaluate-print-pdf.ts
- docs/notes/print-pdf-experiment.md
- docs/specs/imports-and-origin.md (experiment decision line after execution)

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
