# Images in the view: roles and placement

Spec: ../specs/images.md
Depends on: images-02, recipe-editor-and-view-01

## Outcome
A saved or working-copy recipe shows its images exactly where the body says: one main image in the header, optional images in a section header and beside a step. Original notebook images stay out of the normal reading view and are seen only in the source viewer or in import review mode.

## First test (write it red first)
A section header image renders inside its own section and a step image renders beside its own step, while an image with role original is absent from the rendered normal recipe view.

## Acceptance criteria
- [ ] Roles are `main`, `step`, `plating` and `original`; placement is the header, a specific section or a specific step, read from the body image list fields already defined in `recipe-model-02`. This ticket adds no new body fields and no new schema.
- [ ] A `main` image appears in the header once: when a main image is placed in the header it is rendered there and is NOT repeated in a section or a step slot (asserted by counting rendered elements for one image id).
- [ ] `plating` and `step` images render at their placed section or step. Placement comes from content only, so the same body renders identically on phone and desktop.
- [ ] Images cannot be dragged in the view: there is no drag affordance, and the displayed order follows the body array order, so an image moves only when its section or step is moved.
- [ ] Images with role `original` are NEVER rendered inline in the normal recipe view (header, section or step). They are reachable only from the source viewer for a link or photo origin, and from import review mode.
- [ ] The `print` flag does not hide images on screen: an image with `print: false` is still visible in the normal reading view, because print selection belongs to the print tickets.
- [ ] A lazy-loading resolver hook `useImageUrl(path)` in `src/app/images/` resolves a signed URL once per path, defers images below the fold, and renders the ImageSlot placeholder while loading or when no URL can be resolved.
- [ ] The same component accepts an already-cached blob URL, so a cached small image renders while the app is offline. The offline small-image cache policy itself is delivered later by `offline-02`; this ticket declares NO dependency on it and only accepts a ready-made URL.
- [ ] ImageSlot (view) follows its card in docs/design/prompts/11-components-recipe.md (hero in the header, 4:3 in sections), with Vitest component tests for each placement, the single-main rule, the hidden original role, the no-drag rule and the placeholder state.

## Likely files
- src/app/images/useImageUrl.ts
- src/app/images/useImageUrl.test.ts
- src/app/recipe/view/Images.tsx
- src/app/recipe/view/Images.test.tsx

## Estimate
About 220 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
