# Paste text import Edge Function

Spec: ../specs/imports-and-origin.md
Depends on: imports-and-origin-02, imports-and-origin-05, ai-help-01, ai-help-07, ai-help-08, observability-and-deployment-04

## Outcome
Build the authenticated `import-text` Edge Function that turns pasted text into exactly one owner-only recipe draft, using the shared extraction schema, recorded model configuration, AI counter, optional shared translation and safe error wrapper. The screen and handoff are the separate next slice.

## First test (write it red first)
With model HTTP and Supabase test doubles, valid pasted text inserts one `recipe_drafts` row with canonical text origin; after a simulated model/schema failure the handler returns a calm 422 and a subsequent query finds zero draft rows for that `recipeId`.

## Acceptance criteria
- [ ] `supabase/functions/import-text/index.ts` wires a handler exported from `handler.ts`. `createImportTextHandler(deps)` accepts injected model, user-scoped Supabase, counter and translation collaborators so Vitest node tests exercise the complete flow without live AI calls or network access.
- [ ] Verify the caller's Authorization JWT through a user-scoped Supabase client and `auth.getUser()`; return 401 for a missing or invalid token. Never trust a client-supplied user ID or owner ID.
- [ ] Validate the request with strict Zod `{ recipeId: uuid, text: non-blank string }` and a maximum of 50,000 characters. Blank or oversized input returns a clear 400 before any model call and without incrementing the AI counter.
- [ ] Read the caller's `recipe_language` from their profile through the user-scoped client under RLS. A missing usable language does not widen access and does not force a translation.
- [ ] Call `increment_ai_action_count` from `ai-help-01` through the service-role client BEFORE each model attempt, using the authenticated caller ID. The service-role secret is read from `Deno.env` only inside the function and is never returned or logged.
- [ ] Use the provider/model recorded by `ai-help-08` through `AI_PROVIDER_API_KEY` and `AI_MODEL_ID` secrets and one shared configuration seam, rather than hard-coding an unverified model in multiple functions. Request strict JSON-schema output using the extraction schema from `imports-and-origin-05`.
- [ ] Parse and Zod-validate the model answer. Invalid JSON or schema permits at most ONE schema-repair model attempt containing the validation summary; every attempt increments the counter first. If the answer is still invalid, return a calm 422 and create no draft.
- [ ] Map a valid answer with `mapExtractionToDraft` from `imports-and-origin-05`. If the profile language differs from the detected source language, call the shared `supabase/functions/_shared/translate.ts` helper from `ai-help-07`, preserving the original origin and its own counting/fallback rules.
- [ ] Build the canonical origin `{ type: 'text', text: originalPastedText }` from `imports-and-origin-02` and set the body language fields required by `recipe-model-02`. Persist ONLY to `recipe_drafts` through the user-scoped client under RLS: `recipe_id` is the validated client UUID, `owner_id` is derived server-side from the JWT user, and a new row starts at column `version = 1`. Never insert or update `recipes`.
- [ ] Return 200 `{ recipeId }` after successful persistence. If that recipe ID already has a draft for the caller, return a clean 409 `Draft already exists` without overwriting it. Model, validation or pre-persistence failure creates no draft row, proved by a database query in the integration test.
- [ ] Use a pinned Deno `npm:zod` version compatible with the shared schema and the repository's tested shared-module import/bundling path; do not duplicate the extraction schema. Wrap the handler with `observability-and-deployment-04` so unexpected errors are calm and scrubbed of recipe text, URLs and personal data.

## Likely files
- supabase/functions/import-text/index.ts
- supabase/functions/import-text/handler.ts
- tests/functions/import-text.test.ts
- supabase/functions/_shared/modelConfig.ts (shared secret/config seam if needed)

## Estimate
About 280 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
