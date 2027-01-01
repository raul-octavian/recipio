# AI help

## Problem
She tests a recipe several times and notes tweaks after, saves recipes in Romanian even when the source is English, and wants the app to catch gaps. AI can do this, but it must never invent content or change things unseen. In scope: choosing the provider/model, update by instruction, translation on import, a usage counter. Out of scope: combining recipes, a separate "check my recipe" button, a kitchen voice assistant, tiers and billing.

## Discovery
- Files: Edge Functions (call the model, keys as Supabase function secrets), `src/domain/ai/` (change-list type and apply logic), `src/app/ai/` (update dialog, change-list review, clarify question, usage counter, accept-into-draft), `src/app/settings/` AI group.
- Flows: select a section, type an instruction, review before and after, accept into the working draft, Save recipe as usual (which writes the draft through the normal path).
- Views: "Ask AI" on a section, change-list review, clarifying question, usage counter inside the `/settings` AI group.
- Data: monthly count of AI actions per user; the recipe language on the profile; strict change-list schema validated with Zod.

## Decisions
- **Provider and model are chosen in a dedicated pre-M5 spike ticket, `ai-help-08`**, placed at the start of M5 before `ai-help-01` and before `imports-and-origin-06`. Criteria: one low-cost multimodal (vision + text) model capable of strict JSON-schema structured outputs, so one key and one client serve text import, RO/EN translation, AI update and photo import. Target cost is at most about $0.01 per text import (photo cost recorded separately). Keys live in Supabase Edge Function secrets. The timeboxed spike verifies the current model ID, live pricing and reliability on the owner's three real notebook pages / sample recipes, and records the choice in `docs/development-plan.md` D5 (plus a decision note or ADR) **before any model-calling Edge Function ticket starts**. `imports-and-origin-06` depends on `ai-help-08`.
- Order of work: provider spike (`ai-help-08`), update by instruction, then translation on import, then quality checks, then combining recipes (last).
- The AI sees only the selected section plus the ingredient list and returns a short list of changes, shown as before and after. Nothing is applied until she accepts; accepted changes land in the **working draft**, never straight into the saved recipe.
- Update-by-instruction is split into two tickets: `ai-help-05` builds the Ask AI instruction dialog and the before/after change-list review UI and stops at a reviewed, validated change list ready to accept (it may preview against the working draft without writing to the server); **`ai-help-09`** applies the accepted change list into the draft working copy through the existing draft update path (never writes straight to a saved recipe, and marks the review banner state).
- Unclear instructions get one short clarifying question, never a guess. The AI also fixes numbers inside step text when an amount changes.
- Translation: the account has a recipe language; imports are translated into it. The original text stays in the origin record. If translation fails, the original language is used. One language per recipe; AI edits are written in the recipe's language even if the instruction is in another.
- Quality check: the flags from import are the check for now.
- No frontier models. Usage is counted in AI actions per month with a visible counter. The counter is rendered **inside the `/settings` AI group** created by `accounts-and-data-07` (the group's counter slot is empty/hidden until this component exists and the `aiHelp` feature flag is true). No cap for his wife for now; limits come with paid tiers.
- The whole AI surface is gated behind the `aiHelp` feature flag (`src/app/config/features.ts`, default `false` in the POC).

## Acceptance criteria
- [ ] "Use 20 g less sugar" on a section yields a change list that lowers the sugar amount and any matching step text, and applies nothing until accepted.
- [ ] "Less sugar" with no amount produces a clarifying question and no change.
- [ ] Rejecting a change leaves the draft untouched.
- [ ] A change outside the selected section and ingredient list is refused.
- [ ] Accepting a change list applies it to the working draft only — the saved recipe is unchanged until she taps Save recipe — and the change is marked in the review state.
- [ ] An import in English with recipe language Romanian arrives translated, with the English text kept in the origin.
- [ ] A translation failure falls back to the original language and flags it.
- [ ] Each AI action increments the visible monthly counter, which is rendered inside the `/settings` AI group.
- [ ] The provider/model chosen by the `ai-help-08` spike is recorded in `docs/development-plan.md` D5 before any model-calling Edge Function ticket starts.

## Test plan
Vitest domain tests for applying a change list (valid, invalid, out of scope) with the model mocked, and component tests for the dialog, the review list and accept-into-draft behaviour. A small set of recorded model outputs as fixtures. The spike ticket records manual findings rather than unit tests. Not tested: live model quality (checked by hand).

## Risks and open questions
- Provider and model choice and cost per action: **closed as a timing question** — decided in the `ai-help-08` spike at the start of M5, before `ai-help-01` and `imports-and-origin-06`. If no single model meets the criteria, the spike records the reason and the fallback rather than guessing.
- Model output must be validated against a strict schema before use (Zod, shared with the domain apply logic).
- Translating ingredient names for units and density lookups may need a lookup in the source language.
- AI must never fill gaps from its own head: it copies what is there and flags what is missing.

## Size and slicing
9 tickets. Each is one PR targeting under 300 lines of handwritten runtime code and never over 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded); smoke tests written red-first with Vitest, with exhaustive edge cases in adjacent follow-up test tickets where listed.

- ai-help-08: AI provider and model spike and recorded decision
- ai-help-01: AI action counter: table and function
- ai-help-02: AI action counter: visible in settings
- ai-help-07: Translation on import
- ai-help-03: Change list schema and apply logic (domain)
- ai-help-04: Update by instruction: Edge Function with scope rules
- ai-help-05: Update by instruction: dialog and change review list
- ai-help-06: Update by instruction: clarifying question
- ai-help-09: Accept AI change list into the working draft
