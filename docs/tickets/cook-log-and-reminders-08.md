# Finish-these card

Spec: ../specs/cook-log-and-reminders.md
Depends on: cook-log-and-reminders-06, organising-and-search-05, drafts-and-saving-05, images-05, design-system-and-app-shell-04

## Outcome
Home renders a `FinishTheseCard` listing drafts waiting past seven days with gentle copy and a ConfirmDialog-guarded Discard action that never deletes any draft or photo automatically.

## First test (write it red first)
With the `cookLog` feature flag on, a draft older than 7 days appears in `FinishTheseCard` and opens `/recipes/<id>`; clicking Discard and cancelling makes zero RPC and zero Storage calls; advancing the clock 90 days deletes nothing automatically; with the flag off the card is absent.

## Acceptance criteria
- [ ] `FinishTheseCard` (`src/app/home/FinishTheseCard.tsx`) is wired into Home `/` (`organising-and-search-05`) alongside `RediscoverStrip` per P2 in `docs/design/prompts/20-pages.md` and renders ONLY when the `cookLog` feature flag in `src/app/config/features.ts` is `true` (Vitest component tests run both flag off -> absent from DOM and flag on -> rendered via the exported test override helper from `design-system-and-app-shell-07`)
- [ ] Queries the caller's own `recipe_drafts` rows under RLS and applies `selectAbandonedDrafts` from `src/domain/cooklog/reminders.ts` (`cook-log-and-reminders-06`) with an injectable `now` clock prop
- [ ] Card heading is "Finish these" with friendly, gentle UI text (never using the word "abandoned" in user-facing strings); lists drafts older than 7 days oldest-waiting-first (showing up to 3 items with a "See all in Drafts" link navigating to `/?status=draft`)
- [ ] Each row displays the draft title or fallback "Untitled draft" when blank, a pure age label (such as "Waiting 9 days"), and tapping the row navigates to `/recipes/<id>` (the exact existing recipe/draft working-copy route, with no separate draft route)
- [ ] Discard action (available per row and prompted gently for drafts older than 30 days) ALWAYS opens `ConfirmDialog` (`design-system-and-app-shell-04`) first: clicking Cancel leaves the draft and its Storage images untouched (test asserts zero RPC and zero Storage calls and the draft still listed); confirming invokes existing `discard_draft` RPC (`drafts-and-saving-05`) and existing `cleanupAfterDiscard` helper in `src/app/images/cleanup.ts` (`images-05`) rather than reimplementing file deletion
- [ ] Nothing is ever deleted automatically: explicit component test advances the injected clock by 90 days and asserts zero delete RPCs and zero Storage calls without an explicit user confirmation click; when no drafts exceed 7 days the card renders nothing

## Likely files
- src/app/home/FinishTheseCard.tsx
- src/app/home/FinishTheseCard.test.tsx

## Estimate
About 190 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
