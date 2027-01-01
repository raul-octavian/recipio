# AI provider and model spike and recorded decision

Spec: ../specs/ai-help.md
Depends on: foundation-01

## Outcome
A timeboxed spike selects ONE low-cost multimodal model for every M5 AI feature and records the choice, verified live pricing and measured costs in the plan and an ADR before any model-calling Edge Function starts.

## First test (write it red first)
In Vitest (node environment, no network), `estimateCostUsd` on a recorded token usage and rate table returns the expected USD amount; this unit test is written red first.

## Acceptance criteria
- [ ] The spike is timeboxed to about one day and evaluates at least 3 candidate non-frontier models (from at most 2 providers; fewer candidates only when a provider limit is documented with the reason) on 3 representative text recipes - Romanian and English, including fractions, timings and oven details - for import extraction and strict change-list output
- [ ] The chosen model must support strict JSON-schema structured output AND image/vision input and handle Romanian and English recipe text, so one provider API key and one client serve paste text import, link AI fallback, RO/EN translation, AI scoped updates and photo import
- [ ] The valid-output rate is measured on the smoke sample for each candidate (how many answers parse against the strict Zod schema); the selected model achieves 100% valid outputs on that sample, or the measured retry/failure rate and the chosen mitigation (prompt tightening, simpler schema, or one counted retry) are recorded in the ADR before any dependent ticket starts
- [ ] Vision extraction is tested on her 3 real notebook pages from a LOCAL gitignored folder (never committed, sent only to the provider under test) and the reading quality and failure modes are recorded in the ADR; no personal notebook photo and no private family recipe text is ever committed to the repo
- [ ] Average text-import cost per request is measured as measured token usage multiplied by the pricing verified from the provider pricing page on the spike date and must be at most $0.01; the photo-import cost per page is measured and recorded separately with its own explicit numeric target chosen from the measurements. If the cheapest qualifying model exceeds $0.01 per text import, the trade-off is escalated in the ADR and to the owner before `imports-and-origin-06` begins - never silently accepted
- [ ] Deliverable when this ticket is executed: `docs/development-plan.md` D5 records the chosen provider, the exact model ID as verified at execution time, the pricing per 1M input and output tokens, and the JSON-schema structured-output settings - no guessed or remembered model name is written before the spike runs
- [ ] Deliverable when this ticket is executed: `docs/adr/0003-ai-provider-model.md` records the context, the options compared on real samples, the decision, and the cost, latency and privacy notes (including whether the provider trains on submitted data and which no-training or retention settings exist)
- [ ] Deliverable when this ticket is executed: the Supabase Edge Function secret names (`AI_PROVIDER_API_KEY` and `AI_MODEL_ID`) are recorded in the secrets section of `docs/runbook.md`, and `docs/development-plan.md` D5 is updated BEFORE `imports-and-origin-06` starts
- [ ] Deliverable when this ticket is executed: the pure helper `src/domain/ai/cost.ts` exports `estimateCostUsd(usage, rates)` with no network and no provider import, its Vitest unit test in `src/domain/ai/cost.test.ts` is written red first and passes, and the dev-only script `scripts/ai-provider-spike.ts` runs manually with a local `.env.local` key (gitignored, never committed) and never runs in CI
- [ ] Findings from the live provider calls are recorded manually in the ADR (per the spec test plan); the only automated test in this PR is the cost estimator unit test

## Likely files
- docs/adr/0003-ai-provider-model.md
- docs/development-plan.md
- docs/runbook.md
- src/domain/ai/cost.ts
- src/domain/ai/cost.test.ts
- scripts/ai-provider-spike.ts

## Estimate
About 120 lines of runtime script/domain code plus docs and local fixtures (docs, tests and fixtures excluded from runtime cap). Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
