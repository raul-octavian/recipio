# Paste text import screen and draft handoff

Spec: ../specs/imports-and-origin.md
Depends on: imports-and-origin-06, imports-and-origin-12, design-system-and-app-shell-07

## Outcome
Replace the `/add` placeholder with the real flag-filtered method chooser and build the paste-text import screen with safe submit/cancel/error handling and handoff to the shared review mode. A small typed registry lets the link and photo slices add their own entries without rewriting the page.

## First test (write it red first)
In a Vitest component test, `importText: false` leaves `Paste text` absent from the DOM; with the flag true, a valid paste invokes the mocked `import-text` function and navigates exactly once to `/recipes/<recipeId>?review=1` after success.

## Acceptance criteria
- [ ] `src/app/import/importMethods.ts` defines a typed method config with `id: 'type' | 'text' | 'link' | 'photo'`, English label, optional `flagKey?: keyof FeatureFlags` and the target/render seam. The type-in method has no flag requirement; import entries use `importText`, `importLink` or `importPhoto` and are filtered by the helper from `src/app/config/features.ts`.
- [ ] The real `/add` screen renders the method chooser from this registry. `Type it in` is ALWAYS visible, even when every import flag is false. `Paste text` is visible only when `importText` is true; when false it is ABSENT, never disabled. The chooser supports link/photo registry entries, and `imports-and-origin-08` and `imports-and-origin-14` supply their real entries; no broken or disabled future button is shown.
- [ ] Choosing `Type it in` generates a client `RecipeId` through `newRecipeId()` and navigates ONCE to `/recipes/<id>`. A component test asserts the exact URL and one navigation, and asserts that no server draft is written before the person starts typing.
- [ ] The paste screen lives at `/add?method=text` so browser Back returns to the chooser. It has a labelled textarea `Paste recipe text`, a visible character count and trimmed non-empty validation; Submit is disabled for whitespace-only input and the UI reflects the Edge Function's 50,000-character limit.
- [ ] On submit, generate a client `RecipeId` and call `supabase.functions.invoke('import-text', { body: { recipeId, text } })` through an injectable invoke client. While pending, disable duplicate submission and show `Reading recipe...` plus a Cancel button.
- [ ] Cancel stops waiting through an AbortController or equivalent cancellation/ignore-stale-response guard. A late success or failure arriving after Cancel never navigates, changes the pasted text or replaces the calm cancelled state.
- [ ] On function success, navigate exactly to `/recipes/<recipeId>?review=1` so `imports-and-origin-12` opens the shared review mode on the same recipe page.
- [ ] On network or function failure, stay on the Paste screen and preserve the pasted text exactly in the textarea. Show `We could not read a recipe from that text. Check the text or try again.` without technical details and re-enable Submit for an explicit retry.
- [ ] Every NEW submit attempt uses a fresh client `RecipeId`. This prevents a timed-out success followed by retry from colliding with a 409 existing-draft response, while a failed attempt still creates no visible draft.
- [ ] User-facing strings live in `src/strings/en.ts`. Component tests cover flag-off absence, type-in navigation without a draft, success handoff, cancellation with a stale response, and failure with the pasted value preserved.

## Likely files
- src/app/import/importMethods.ts
- src/app/import/AddPage.tsx
- src/app/import/AddMethodChooser.tsx
- src/app/import/PasteText.tsx
- src/app/import/PasteText.test.tsx
- src/app/import/AddMethodChooser.test.tsx
- src/app/shell/routes.tsx (/add and query-method wiring)
- src/strings/en.ts

## Estimate
About 260 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
