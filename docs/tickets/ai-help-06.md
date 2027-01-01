# Update by instruction: clarifying question

Spec: ../specs/ai-help.md
Depends on: ai-help-05, ai-help-04

## Outcome
An ambiguous instruction gets ONE short clarifying question with optional suggestion chips and a free-text reply, instead of a guessed change list.

## First test (write it red first)
With a mocked client returning `{ type: 'question', question: 'How much less sugar?', suggestions: [...] }` for the instruction "less sugar", the dialog shows the question card and NO change list, and the working copy stays deep-equal to its state before the request.

## Acceptance criteria
- [ ] The response Zod union in `src/domain/ai/changes.ts` is extended in this ticket to include `{ type: 'question', question: string, suggestions?: string[] }` alongside `{ type: 'changes', changes: [...] }`, still `.strict()` on both variants, with a pure schema test that accepts both variants and rejects an unknown extra key or a question without text
- [ ] "Less sugar" with no amount, or any instruction missing a value it needs, produces a question and NO change list: the review list from `ai-help-05` is not rendered and `onAccept` cannot fire until a change list arrives. The model is told never to guess an amount and to ask one short question instead
- [ ] The question card renders the question text, optional suggestion chips that fill the reply input when tapped, a free-text reply input and "Send" / "Cancel"; Send is disabled while the reply is blank or a request is in flight, and Cancel aborts the request through the `AbortController`, so a late answer can never overwrite newer state
- [ ] Submitting the reply calls the same update client again with the original instruction plus the clarification answer and the SAME scope; the context sent is bounded - the current scoped slice plus one compact instruction/answer pair, never an unbounded chat history
- [ ] At most 3 clarification rounds are allowed: on the 4th question the dialog shows a calm message asking for a simpler instruction and resets the form, so the flow can never loop forever (a Vitest test asserts the 4th question stops the loop and resets the form)
- [ ] When the follow-up answer is a change list, the dialog transitions to the existing change review list from `ai-help-05`, where Accept emits `onAccept(changeList)` exactly as before - still no direct mutation, since the working-draft apply stays in `ai-help-09`
- [ ] Cancelling the question, or the whole dialog, at any point closes it with zero change: the working copy is deep-equal to its state before the flow (component test) and no draft write was attempted
- [ ] The flow is gated by the same `aiHelp` feature flag, adds no new entry point, and any prompt tweak needed so the model emits the question variant is a small additive change in `supabase/functions/ai-update/prompt.ts` (the response parser was built as a discriminated union in `ai-help-04`)

## Likely files
- src/domain/ai/changes.ts
- src/domain/ai/changes.test.ts
- src/app/ai/AskAIDialog.tsx
- src/app/ai/ClarifyQuestion.tsx
- src/app/ai/ClarifyQuestion.test.tsx
- src/app/ai/AskAIDialog.test.tsx
- supabase/functions/ai-update/prompt.ts

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
