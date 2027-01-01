# Source viewer

Spec: ../specs/imports-and-origin.md
Depends on: imports-and-origin-02, design-system-and-app-shell-07

## Outcome
Wire `/recipes/:id/source` to a real source viewer that shows the saved original for each canonical origin variant, loads private photo originals safely, and offers an external live-site link without ever embedding the live page.

## First test (write it red first)
In a Vitest component test, a saved text recipe at `/recipes/:id/source` shows its original pasted text and a saved URL recipe shows its extracted text plus a new-tab live-site link; a DOM query finds zero iframes.

## Acceptance criteria
- [ ] Wire the route already declared by `design-system-and-app-shell-07` in `src/app/shell/routes.tsx` to `src/app/recipe/SourceViewer.tsx`. The existing recipe action registry exposes the Source/Open source action only for eligible origins, and a component test activates that action and asserts navigation to `/recipes/<id>/source`.
- [ ] Read the canonical origin from `imports-and-origin-02`: `text` reads `origin.text`, `url` reads `origin.sourceUrl` and `origin.extractedText`, and `image` reads `origin.storagePaths` and optional `origin.fileNames`.
- [ ] A text origin renders the original pasted text in a readable `pre-wrap` block without interpreting it as HTML.
- [ ] A URL origin renders the saved extracted recipe text summary and the source URL. An outline anchor labelled `Open original website` appears only for a URL origin with `sourceUrl` and uses `target="_blank"` and `rel="noopener noreferrer"`. The live page is never embedded, and the component test asserts that there is no `iframe` in the DOM.
- [ ] An image origin loads the 1 to 5 ordered `storagePaths` from the private bucket through authenticated Storage download or short-lived signed URLs with an approximately one-hour expiry, refreshed on mount and using the helper pattern from `images-02`. Multiple pages have simple Previous/Next controls and optional file-name labels; no permanent public URL is created or persisted.
- [ ] A manual origin shows the calm `No saved original for this recipe` state with a Back to recipe link. The recipe menu's Source action is hidden for a manual origin or when there is no saved original/source URL.
- [ ] The viewer reads the owner's saved recipe under RLS. If no saved recipe exists yet, it may load only that owner's draft origin under `recipe_drafts` RLS so the person reviewing an import can still inspect it. If neither is available to the signed-in owner, it shows a calm not-saved/not-available state and never exposes another user's recipe, draft or image.

## Likely files
- src/app/recipe/SourceViewer.tsx
- src/app/recipe/SourceViewer.test.tsx
- src/app/shell/routes.tsx (route component wiring)
- src/app/recipe/recipeActions.ts (Source action and visibility)
- src/app/images/signedUrl.ts (one-hour expiry option if needed)

## Estimate
About 220 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
