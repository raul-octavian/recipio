# Imports and origin

## Problem
She has recipes in notebooks and online, and typing every one is a barrier. Imports must turn pasted text, a link or a notebook photo into a draft in the one recipe shape, keep the original, and let her check the result. In scope: the input module contract, origin record, paste-text, link and photo imports, the source viewer, and import review on the recipe page. Out of scope: AI update and translation (own spec), importing from other apps.

## Discovery
- Files: `src/domain/import/` (pure module contract, model output mapping schemas — pure TypeScript, Zod only), `src/app/import/` (entry screens and function-call clients), `src/app/recipe/` (import review mode on the recipe page), Edge Functions under `supabase/functions/`, source viewer.
- Flows: choose an enabled input on `/add` > module or Edge Function produces a draft in the recipe shape and saves the origin original > open `/recipes/:id?review=1` (same recipe page, review mode) > review side-by-side on desktop or Draft | Original toggle on phone > fix sections or link ingredients > Save recipe (promotes draft, clears `review` in place without navigation/remount).
- Views: import entry `/add` (only feature-flag-enabled options shown; unbuilt ways hidden, never disabled), draft on `/recipes/:id`, review mode `?review=1` on `/recipes/:id`, source viewer `/recipes/:id/source`.
- Data: origin metadata on the recipe; originals stored as saved text/extracted recipe (paste, link) plus clean PDF if the print-PDF experiment proves out, or the full original photo in private Storage for photo imports.

## Decisions
- POC is manual only. Early release (M5) adds paste text, link and photo imports. `/add` options and first-run large buttons render only when the matching feature flag from `src/app/config/features.ts` is on: `importText` for paste, `importLink` for link, `importPhoto` for photo. Flags default to `false` until enabled per milestone/deployment.
- Each input is an independent input module: raw input in, a draft recipe out, same `DraftRecipe` body shape. Modules share one contract test suite.
- Every import creates a draft (client-generated `RecipeId` reused as `recipe_id` and URL ID) and is reviewed before Save. It never writes straight into a saved recipe. A failed import leaves no server draft and shows a clear message.
- AI only copies what is on the page. Fields it cannot find stay empty and are flagged; missing amounts may stay unlinked/absent. Tips become notes flagged for review; history and life story are left out. Everything passes a strict Zod output schema before mapping.
- **AI provider and model are decided in `ai-help-08`** (the timeboxed pre-M5 spike at the start of M5, before `ai-help-01` and before `imports-and-origin-06`): one low-cost multimodal (text + vision) model supporting strict JSON-schema structured outputs, target <= $0.01 per text import (photo cost recorded separately), keys in Supabase Edge Function secrets, verified on real sample recipes and 3 notebook pages, recorded in `development-plan.md` D5. No model-calling Edge Function ticket starts before `ai-help-08` is complete.
- **Import review is a mode of `/recipes/:id`** (`?review=1`), built once by `imports-and-origin-12` early in M5 (`src/app/recipe/ImportReview.tsx`), not a separate route and not photo-only. Paste, link and photo drafts all open `/recipes/:id?review=1` after import (`imports-and-origin-13`, `imports-and-origin-08`, `imports-and-origin-14`). Desktop renders review side-by-side with the saved original; phone renders a Draft | Original toggle. Save recipe exits review in place (clears `?review=1` with replace semantics, keeping the same `/recipes/:id` route and component instance).
- **Linking ingredients at review:** QuickAdd/imported names match against the user's cached catalog (case/accent-insensitive, aliases checked) and auto-link exact matches. `ingredient-catalog-08` adds a review bar for unknown names offering "Create N new ingredients" (creates owner-scoped catalog rows and links their `ingredientId`s) plus linking to existing catalog items. Unmatched rows may stay as unlinked `name` rows (`ingredientId` omitted) and are allowed at Save per the ingredient catalog spec. `ingredient-catalog-08` plugs into the review mode from `imports-and-origin-12`.
- Link order: embedded recipe data on the page first; then the site's print view as a clean PDF (a time-boxed experiment `imports-and-origin-10` that ships only if it works on most blogs she uses); then AI extraction from the page text.
- Originals kept: for links, the URL and the extracted recipe (not the whole page) plus the clean PDF if it works; for paste text, the pasted text; for photos, the full original photo in private Storage. All user-owned records/files cascade on account deletion.
- The source viewer (`/recipes/:id/source`) shows the saved original in the app only when she asks, with a button to the live site opening in a new tab. The live page is never embedded.
- Photo import is split into `imports-and-origin-11` (pure domain mapping + Edge Function `import-image` with schema validation, counter and fixture contract tests on 3 real pages) and `imports-and-origin-14` (`PhotoImport.tsx` capture/upload UI, feature-flagged by `importPhoto`, handing off to `/recipes/:id?review=1`). Paste import is likewise split into `imports-and-origin-06` (Edge Function `import-text` + validation + counter tests) and `imports-and-origin-13` (`PasteText.tsx` screen and draft handoff, `importText` flag).
- Link ticket dependencies reference `drafts-and-saving-06` (the recipe/draft screen and Save flow), never `drafts-and-saving-08` (which is only the home-list Drafts filter). Domain mapping modules in `src/domain/import/` import no Supabase or framework code; Edge Function calls and secret keys live in `supabase/functions/` and `src/app/import/`.
- Edge Functions are deployed by `observability-and-deployment-10` (placed in M5 after the import Edge Function tickets or positioned topologically in M5 — check INDEX order; `obs-04` Edge Function error wrapper also M5). AI calls count against the `ai-help-01` counter.

## Acceptance criteria
- [ ] Any module's output passes `DraftRecipe` validation (shared contract test; item instance `id`s are present even in drafts).
- [ ] A page with embedded recipe data imports without calling AI.
- [ ] A field the module cannot find is empty and flagged in the draft, never invented.
- [ ] The saved draft and promoted recipe carry an origin record with type, original reference and source URL where relevant.
- [ ] Paste, link and photo drafts all open review mode on `/recipes/:id?review=1` with desktop side-by-side and phone Draft | Original toggle; Save promotes in place and leaves review mode without changing recipe ID.
- [ ] Review offers creation/linking of unknown catalog ingredients (`ingredient-catalog-08`); Save still succeeds for deliberately unlinked rows with `name`.
- [ ] `/add` and first-run show paste, link and photo options only when `importText`, `importLink` and `importPhoto` flags are enabled respectively; hidden options are absent, not disabled.
- [ ] Source viewer opens the saved original; live-site button opens in a new tab and the live page is never embedded.
- [ ] A failed import or rejected model output leaves no server draft, records usage only per counter spec, and shows a calm message.
- [ ] Import Edge Functions run under the AI provider/key configured by `ai-help-08` and record errors through `observability-and-deployment-04` without recipe text or PII leakage.

## Test plan
Vitest contract tests for modules and domain mapping; Vitest Edge Function/integration tests with mocked model HTTP responses (never live model calls in CI); fixture HTML files from real recipe pages; component tests for review mode and entry screens. Not tested in CI: live AI quality beyond recorded fixtures (verified manually in `ai-help-08`).

## Risks and open questions
- Handwriting reading quality is unknown; `ai-help-08` and `imports-and-origin-11` test on her actual pages before photo import is promised. Placement of photo feature flag defaults to off until verified.
- Fetching pages from a server may be blocked by some sites; link flow handles fetch failure with a clear error and never saves partial junk without review.
- Copyright: only the extracted recipe (plus URL and optional clean PDF if accepted) is kept, never full third-party page archives beyond what origin spec allows.
- Original notebook photos for handwriting review may exceed the 32 KB body-image budget; store review originals at a dedicated review budget (read `imports-and-origin-11` / `images` risk note) in the same private user-scoped bucket.

## Size and slicing
14 tickets. Each is one PR targeting under 300 lines of handwritten runtime code and never over 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded); smoke tests written red-first with Vitest, with exhaustive edge cases in adjacent follow-up test tickets where listed.

- imports-and-origin-01: Import module contract and shared contract tests
- imports-and-origin-02: Origin record saved with the recipe
- imports-and-origin-03: Manual module as the first implementation
- imports-and-origin-04: Source viewer
- imports-and-origin-12: Import review mode on the recipe page
- imports-and-origin-05: Paste text: model output schema and mapping (domain)
- imports-and-origin-06: Paste text import Edge Function
- imports-and-origin-13: Paste text import screen and draft handoff
- imports-and-origin-07: Link: read embedded recipe data (domain, fixtures)
- imports-and-origin-08: Link import: fetch page, read embedded data and link entry UI
- imports-and-origin-09: Link: AI fallback from page text
- imports-and-origin-10: Print-to-PDF experiment
- imports-and-origin-11: Photo import: store original and read it (Edge Function)
- imports-and-origin-14: Photo import capture and upload screen
