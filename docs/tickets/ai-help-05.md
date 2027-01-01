# Update by instruction: dialog and change review list

Spec: ../specs/ai-help.md
Depends on: ai-help-03, design-system-and-app-shell-04

## Outcome
With the `aiHelp` flag on, Ask AI opens a dialog that sends her instruction to the update endpoint and shows a before/after review list with Accept and Discard - without changing the recipe or the draft itself.

## First test (write it red first)
With a mocked client returning two changes, the dialog shows both before/after pairs, and pressing Discard closes the review with the `onAccept` callback never called and the recipe prop deep-equal to its original value.

## Acceptance criteria
- [ ] Components live in `src/app/ai/`: `AskAIButton.tsx`, `AskAIDialog.tsx` and `ChangeReviewList.tsx`. Entry points are the "Ask AI" action in the sticky recipe toolbar (recipe scope) and an "Ask AI" item in the section header or menu (section scope), and BOTH render ONLY when the `aiHelp` feature flag from `src/app/config/features.ts` is TRUE (off in the POC, enabled in M5). A component test with the flag forced false asserts there is NO Ask AI button anywhere in the DOM
- [ ] The dialog is an `EditSheet` from `design-system-and-app-shell-04`, so it is a bottom sheet on phones and a dialog on desktop, traps focus, and closes on Escape or backdrop click without changing anything
- [ ] The instruction field requires at least 1 non-blank character, the submit button is disabled while a request is in flight, and Cancel aborts the in-flight request through an `AbortController`, so a late response can never overwrite newer state (component test: resolve the mocked promise after Cancel and assert nothing is rendered and no callback fires)
- [ ] The network goes through an injected typed client interface (`aiUpdateClient`) with a default fetch implementation, so Vitest component tests mock the client with zero network calls and no Edge Function deployment; this ticket does NOT depend on the `ai-help-04` function and can be built against the contract first
- [ ] While waiting the dialog shows a calm "Preparing suggestion..." state; on failure it shows a calm human message with a "Try again" button, never a raw error, stack trace or provider detail, and never logs recipe text to Sentry
- [ ] `ChangeReviewList.tsx` renders each proposed change as a human label plus BEFORE and AFTER values - side by side on wide screens, stacked on phones - built from the `BeforeAfterEntry` shape of `ai-help-03`; it shows the scope and the number of changes and offers "Accept" and "Discard"
- [ ] SCOPE BOUNDARY: this ticket renders the review UI and emits the validated proposed change list through an `onAccept(changeList)` callback (or lifts the confirmed proposal to its parent). It never writes into the working copy, never calls a draft or recipe write, and never mutates the recipe prop - applying into the working draft is owned by `ai-help-09`
- [ ] Rendering the proposed before/after list does NOT mutate the recipe prop (deep-equal assertion), and Discard closes the review leaving `onAccept` uncalled and the draft untouched
- [ ] The dialog branches on the response `type` and shows a calm fallback for an unknown variant instead of crashing, so the clarifying-question variant added in `ai-help-06` plugs into this same dialog without rewriting it
- [ ] `AskAI` follows its card in `docs/design/prompts/11-components-recipe.md`, gets its registry entry in `docs/design/components.md` (planned to done) and light and dark Storybook stories for the idle, loading, review and error states in the same PR

## Likely files
- src/app/ai/AskAIButton.tsx
- src/app/ai/AskAIDialog.tsx
- src/app/ai/ChangeReviewList.tsx
- src/app/ai/aiUpdateClient.ts
- src/app/ai/AskAIDialog.stories.tsx
- src/app/ai/AskAIDialog.test.tsx
- src/app/ai/ChangeReviewList.test.tsx
- docs/design/components.md

## Estimate
About 250 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
