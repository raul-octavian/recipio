# View: sections, steps, notes and before-you-start

Spec: ../specs/recipe-editor-and-view.md
Depends on: recipe-editor-and-view-01, recipe-model-03, design-system-and-app-shell-11

## Outcome
The reading view completes the method and notes: sections and ordered steps, singular body notes at every entity level, and the derived Before-you-start strip.

## First test (write it red first)
A recipe with one untitled Method section, an important root note, preheatFirst and one do-ahead ingredient renders a plain method list, a highlighted note and the expected Before-you-start items.

## Acceptance criteria
- [ ] Sections render in body order with optional title and intro text. Exactly one untitled section renders as a plain method list without a redundant section heading, while titled sections show their headings.
- [ ] Steps render in their stored order within each section and are numbered from 1 for each section. Existing section/step image placement slots are displayed from supplied props; image uploading and editing are not added here.
- [ ] Recipe root, section and step each render only their optional singular `note` through NoteCallout, and an ingredient renders `note.text` inline after its name. Important notes are highlighted in both presentations.
- [ ] Section `uses` displays resolved ingredient names supplied by the caller, never raw catalog IDs or `{id,name}` objects written into the body; invalid references remain subject to the recipe schema validation from recipe-model-02.
- [ ] Before-you-start uses the pure derived list from recipe-model-03: preheat when `oven.preheatFirst`, row `doAhead` ingredients including note text when present, and any entity whose `note.doAhead` is true, in stable recipe order.
- [ ] An ingredient with both row `doAhead` and `note.doAhead` appears once. A strip with no items renders nothing, and ticking a BeforeYouStart checkbox is local UI state that never edits the recipe.
- [ ] Matches non-M6 view states of page card P3 from docs/design/prompts/20-pages.md (M6 CookedButton/RatePrompt/MyNotes are NOT part of this ticket and render later only behind cookLog feature flag). No M6 cook-log ticket is a dependency.
- [ ] BeforeYouStart, SectionCard and StepItem follow their cards in docs/design/prompts/11-components-recipe.md and work in the phone and desktop reading layouts.

## Likely files
- src/app/recipe/view/Sections.tsx
- src/app/recipe/view/BeforeYouStart.tsx
- src/app/recipe/view/Sections.test.tsx
- src/app/recipe/view/BeforeYouStart.test.tsx

## Estimate
About 220 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
