# My notes on the recipe page

Spec: ../specs/cook-log-and-reminders.md
Depends on: cook-log-and-reminders-10, cook-log-and-reminders-02, recipe-editor-and-view-02

## Outcome
The recipe page provides a collapsible "My notes" section, collapsed by default, where she can read, add, edit and delete private `personal_notes` for that recipe without ever altering the recipe body or printout.

## First test (write it red first)
With the `cookLog` feature flag on, "My notes" starts collapsed with its count, expands to show notes newest first, adds a note via `add_personal_note` leaving `recipes.content` untouched, and the note text is absent from the rendered print layout; with the flag off the section is absent.

## Acceptance criteria
- [ ] `MyNotes` (`src/app/recipe/MyNotes.tsx`) sits on the recipe page below the method/notes area (matching P3 in `docs/design/prompts/20-pages.md`) and renders ONLY when the `cookLog` feature flag in `src/app/config/features.ts` is `true` (Vitest component tests run both flag off -> absent from DOM and flag on -> rendered via the exported test override helper from `design-system-and-app-shell-07`)
- [ ] Collapsible and collapsed by default on load: header toggle displays "My notes" with note count (for example "My notes (3)") and `aria-expanded="false"` so personal notes stay out of the main recipe flow until opened on demand
- [ ] When expanded: lists this recipe's `personal_notes` newest first (`created_at desc`) with formatted dates (and subtle linked-cook label when `cook_id` is present), supports inline editing of note text via owner RLS UPDATE and deletion with a small confirmation via owner RLS DELETE (`cook-log-and-reminders-10`), and provides an add input ("Write a private note..." + Add button disabled when blank) calling `add_personal_note` RPC and prepending the created note immediately
- [ ] Exposes a shared personal-notes query hook `src/app/cooklog/usePersonalNotes.ts` plus an expansion trigger / `initialCookId` callback prop (or `?notes=open` query handling) on the recipe page host so tapping "Add a note" after cooking in `cook-log-and-reminders-02` expands `MyNotes`, focuses the input and links the new note via `cook_id` without introducing a circular dependency
- [ ] Privacy assertions verified in Vitest tests: adding a personal note leaves `recipes.content` and `recipe_drafts.content` byte-identical with no new draft or version created; personal note text NEVER appears inside the rendered print layout component (asserted on the print DOM) and never enters recipe search text; mocked owner-scoped queries never return another user's notes

## Likely files
- src/app/cooklog/usePersonalNotes.ts
- src/app/recipe/MyNotes.tsx
- src/app/recipe/MyNotes.test.tsx

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
