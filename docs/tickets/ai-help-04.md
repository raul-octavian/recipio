# Update by instruction: Edge Function with scope rules

Spec: ../specs/ai-help.md
Depends on: ai-help-01, ai-help-03, ai-help-08, observability-and-deployment-04

## Outcome
An authenticated Edge Function loads the caller own current working recipe, asks the chosen model for a scoped change list, validates it against the strict schema and the pure scope rules, and returns a proposed change list with before/after entries. It never writes a recipe or a draft.

## First test (write it red first)
With the model call mocked, the instruction "20 g less sugar" on a section scope returns one amount change for the sugar row plus the matching step-text change, the AI counter was incremented before the model call, and a proposal touching another section returns a calm error instead of an executable list.

## Acceptance criteria
- [ ] `supabase/functions/ai-update/index.ts` (Deno) verifies the Authorization bearer token and builds a user-scoped Supabase client from the caller JWT; the caller identity comes only from that token (never from the request body) and every read runs under RLS, so another user recipe or draft can never be loaded
- [ ] The request body is `{ recipeId, scope, instruction }`, where `scope` is the `ChangeScope` union from `src/domain/ai/changes.ts` and `instruction` is a non-blank string with a maximum length (for example 500 characters); unknown fields in the request are rejected with a calm 400
- [ ] The server loads the CURRENT content itself: the caller `recipe_drafts` row for that recipe id if one exists, otherwise the saved `recipes` row, through the RLS client. The client never sends a whole recipe body for the model to trust, so the request cannot read anyone else data and the instruction is always applied to the latest server copy
- [ ] Only the scoped slice is sent to the model: the selected section (title, text, steps, note) plus the ingredient list for section scope, or the whole body for recipe scope, never another section in a section scope. The prompt carries the recipe language and asks for the change text in that language even when the instruction is in another language
- [ ] The AI counter is incremented through `increment_ai_action_count` from `ai-help-01` using the service-role client (service-role key read only from `Deno.env` inside the function, never returned to or reachable by the browser) BEFORE the model provider request, so a provider failure or an invalid-schema answer after the request is still counted and cannot be used as a free retry
- [ ] Provider, model id and key come from the `ai-help-08` decision through the `AI_PROVIDER_API_KEY` and `AI_MODEL_ID` secrets in `Deno.env`; no provider key, no pricing and no request body is ever logged or sent to Sentry
- [ ] The strict change schema lives in `src/domain/ai/changes.ts` (pure TypeScript, Zod only, no Node or Deno API) and the Deno function imports it by relative path so ONE schema is canonical for browser and Edge Function; zod is pinned to the same version as in `package.json` through the imports map in `supabase/functions/deno.json`, so the `npm:zod` specifier resolves identically in both runtimes
- [ ] The model answer is parsed with that strict schema and, for this ticket, the response is `{ type: 'changes', changes: [...], preview: BeforeAfterEntry[] }`; the parser is a small discriminated union so `ai-help-06` can add `{ type: 'question', ... }` without changing this contract
- [ ] Before anything is returned, the pure domain scope and apply check from `ai-help-03` runs as a dry run against the loaded body: if the model proposes a change outside the requested scope, targets an unknown id, or fails the strict schema, no executable list is returned. The function answers with a calm typed error and at most ONE automatic schema-repair retry, whose model call is counted as another AI action; there is never a silent retry loop
- [ ] The function never writes to `recipes`, `recipe_drafts` or Storage; its only write is the counter increment call
- [ ] The handler is wrapped with the Edge Function error wrapper from `observability-and-deployment-04` (`supabase/functions/_shared/withErrors.ts`), so an unexpected error returns a calm JSON 500 and is reported scrubbed, with no recipe text, no instruction text and no PII in the report
- [ ] Vitest tests run in the node environment with the model HTTP call, `Deno.env` and the Supabase client mocked: happy path (amount plus matching step text), out-of-scope proposal rejected, invalid schema rejected, counter incremented before the model call and once per call including the single retry, no write call to `recipes` or `recipe_drafts`, and a missing or invalid token returns 401 without touching the counter

## Likely files
- supabase/functions/ai-update/index.ts
- supabase/functions/ai-update/prompt.ts
- supabase/functions/ai-update/index.test.ts
- supabase/functions/deno.json

## Estimate
About 240 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
