# Component registry

Read this instead of scanning the code. Prompts for design agents: `docs/design/prompts/` (components first, then pages). Offline badge is the `offline` variant of StatusBadge. Before building UI, find the component here. A new component must be added to this file, with a story, in the same PR. Layers: **primitive** (shadcn/ui source owned in `src/components/ui`), **shared** (ours, generic), **recipe** (ours, domain). All colours and sizes come from tokens. Feature flags in `src/app/config/features.ts` (`importText`, `importLink`, `importPhoto`, `aiHelp`, `cookLog`, all false in the POC) gate optional UI: AskAI components render only when `aiHelp` is on, and cook-log components render only when `cookLog` is on (off until M6).

| Component | Layer | Purpose | Used by (tickets) | Status |
|---|---|---|---|---|
| Button, Input, Textarea, Label, Select, Checkbox, Switch | primitive | form basics | everywhere | planned |
| Tabs, Accordion, Popover, Tooltip | primitive | navigation and disclosure | home, recipe | planned |
| SortableList | shared | reorder by drag, keyboard or menu | editor | planned |
| ActionMenu, CommandPalette | shared | row, context, header and desktop action menus from one registry (no edit menu item) | everywhere | planned |
| EditSheet | shared | bottom sheet on phone, dialog on desktop; Save applies locally to working copy | editor, AI review, print options | planned |
| ConfirmDialog | shared | confirm leave, discard, delete | drafts, settings | planned |
| Toast with Undo | shared | feedback and undo | save, QR cook | planned |
| StatusBadge | shared | Draft, Draft pending, Offline, Saved status pills | drafts, offline, recipe list | planned |
| EmptyState | shared | empty lists and first run (options filtered by feature flags) | home, drafts, search | planned |
| Chip | shared | tags, filters (Drafts chip count), optional header items, section uses references | organising, editor | planned |
| PageHeader, TwoColumn | shared | page structure (phone overflow menu, desktop sidebar) and desktop recipe layout | all screens | planned |
| AppNav | shared | 4-item nav (Recipes, Add, Drafts -> `/?status=draft`, Settings); active state accounts for query param (Drafts badge is active state only, not a numeric count) | app shell | planned |
| RecipeHeader | recipe | hero image with title, source icon, servings, timings, oven | recipe page | planned |
| RecipeToolbar | recipe | sticky portions, units, and Ask AI (when `aiHelp` flag on) bar | recipe page | planned |
| AskAI | recipe | AI instruction dialog and before/after change review; accepts into working draft (gated behind `aiHelp` feature flag) | recipe page, recipe toolbar | planned (feature flag: `aiHelp`) |
| CookedButton | recipe | "I cooked this" cook logger (gated behind `cookLog` feature flag, off until M6) | recipe page | planned (feature flag: `cookLog`) |
| RatePrompt | recipe | asks how a dish turned out, later (gated behind `cookLog` feature flag, off until M6) | home, recipe | planned (feature flag: `cookLog`) |
| MyNotes, NewNotesCard | recipe | private post-cook `personal_notes` and the since-last-cook card (gated behind `cookLog` feature flag, off until M6) | recipe, list | planned (feature flag: `cookLog`) |
| TranslationNotice | recipe | AI translation needs a check (gated behind `aiHelp` feature flag) | recipe, import review | planned (feature flag: `aiHelp`) |
| AmountUnitInput | recipe | numeric amount and unit Select (12 canonical + custom) entry with approximate-original preview in editor | editor, view | planned |
| IngredientPicker | recipe | pick or create one of the user's ingredients (inline link or create) | editor, import review | planned |
| QuickAddLine | recipe | "200 g flour" parsed into numeric amount, unit and name, with exact-match auto-link and inline Link or create | editor | planned |
| IngredientRow, IngredientGroup | recipe | one ingredient (note rendered inline from `note.text`, highlighted when `note.important`; `doAhead` / `doesNotScale` flags; `formatAmount` display) and a named group | view, editor, print table | planned |
| NoteCallout | recipe | singular entity note `{text, important, doAhead?}`, highlighted when `important` | view, editor, print grid | planned |
| TimingChip, OvenBadge | recipe | timings and oven block | header | planned |
| BeforeYouStart | recipe | auto strip from oven `preheatFirst`, row `doAhead`, and `note.doAhead` deduplicated per item | view | planned |
| PortionsControl, UnitSwitch | recipe | portion scaling and display unit switching (never mutates stored values) | view | planned |
| SectionCard, StepItem | recipe | section (with `uses` ingredient name chips and optional `note`) and step (with `id`, optional image and `note`) | view, editor | planned |
| ImageSlot | recipe | image at its placement with role and print flag | view, editor | planned |
| DraftBanner | recipe | draft status line ("Unsaved changes" / "Saving..." / "Draft saved just now"), "Save recipe", "Discard draft", and Saved \| Draft (`?v=saved`) toggle; no manual draft-save button, no editing-mode prop; changes in place | recipe page | planned |
| CategoryTree, TagInput | recipe | organising | home, editor | planned |
| RecipeListItem | recipe | row in the contents (shows "Draft pending" badge when saved recipe has a draft) | home, drafts | planned |
| PrintTable, NotesGrid | recipe | print layout parts (multiples columns, body notes) | print | planned |
| RediscoverStrip, FinishTheseCard | recipe | rediscovery and unfinished-draft reminders (gated behind `cookLog` feature flag, off until M6) | home | planned (feature flag: `cookLog`) |
