# How components interact

One rule: **the recipe page owns the state; components take props and emit events.**

## State owned by the recipe page
- `working`: the recipe working copy being shown (the draft if one exists, otherwise the saved recipe).
- `saved`, `draft`: both versions when a draft exists. `view`: `"draft"` or `"saved"` (URL-driven via `?v=saved`; default `"draft"` when a draft exists, `"saved"` when viewing the saved version read-only).
- `portions`: number, default 1 (scaling multiplier, never stored).
- `unitSystem`: `"original" | "metric" | "imperial"` (display unit system, never stored).
- `editing`: which part is open in an EditSheet, or null (no global editing mode; inline editing affordances and EditSheets are available whenever online and not viewing `?v=saved`).
- `draftSaveStatus`: `"clean" | "unsaved" | "saving" | "saved"` (drives the single status line: `"Unsaved changes"` / `"Saving..."` / `"Draft saved just now"`).
- `online`: boolean.
- `missing`: list of what Save recipe still needs (title, 1 ingredient, 1 step), derived from `working`.
- `reviewMode`: boolean (URL-driven via `?review=1` for imported drafts on `/recipes/:id`).
- `features`: typed feature flags from `src/app/config/features.ts` (`importText`, `importLink`, `importPhoto`, `aiHelp`, `cookLog`).

## Events and effects
| From | Event | Effect |
|---|---|---|
| PortionsControl | `onChange(n)` | page sets `portions`; every IngredientRow recomputes its numeric amount; PrintTable uses the same value as the default first column; step text is not touched and a small "Numbers in steps are not scaled" note appears when `portions` is not 1 |
| UnitSwitch | `onChange(system)` | page sets `unitSystem`; IngredientRow shows converted amounts without mutating stored values; approximate cross-dimension results (via catalog density) show `~` and a read-only original amount/unit hint (hidden when switching back to Original) |
| IngredientRow | `onEdit`, `onEditNote` | opens EditSheet for that ingredient (details) or opens the inline note action / note EditSheet for its optional body `note` |
| EditSheet (any) | `onSave(values)` | applies values to the local `working` copy only; the first persisted change creates the draft (pure copy-on-write), sets `draftSaveStatus` to `"Unsaved changes"`, starts the 2-second debounced server autosave when online, and closes the sheet |
| EditSheet | `onCancel` | closes, no change |
| SectionCard | `onEditSection`, `onAddStep`, `onEditNote`, `onMoveUp`, `onMoveDown` | same pattern: open an EditSheet or update `working` |
| StepItem | `onEdit`, `onAddImage`, `onEditNote` | EditSheet for the step, image picker, or singular step `note` EditSheet |
| NoteCallout | `onEdit` | EditSheet for that entity's singular optional `note: {text, important, doAhead}` field (recipe root, section, or step) |
| QuickAddLine | `onSubmit(text)` | parser turns text into an ingredient added to the group (fractions like `1/2` and `1 1/2` converted to numbers immediately; exact normalized match auto-links catalog `ingredientId`; unmatched rows show inline Link or create; unparseable text adds a name-only row) |
| BeforeYouStart | none (derived) | rebuilt whenever `working` changes: oven block when `preheatFirst`, plus every ingredient row with `doAhead: true` (showing `note.text` if present) and every entity `note` with `doAhead: true`, deduplicated per item so an ingredient with both flags appears once |
| DraftBanner | `onSaveRecipe` | validates `missing`; if empty, promotes the draft to the saved recipe in place on the same URL (no navigation, no remount), clears the draft, and briefly confirms "Saved" for 3 seconds then disappears. On a blank scaffold, the "Needs: title, 1 ingredient, 1 step" text turns into "Save recipe" once all three are present |
| DraftBanner | `autosave` (status line) | no manual draft-save button: 2 seconds after the last edit while online, persists the draft to the server; single status line shows `"Unsaved changes"` -> `"Saving..."` -> `"Draft saved just now"`. On a version conflict, autosave pauses and prompts with an explicit choice (`"Load latest"` or `"Overwrite with my version"`), never silently overwriting |
| DraftBanner | `onDiscardDraft` | opens ConfirmDialog; on confirm removes the draft and returns to the saved recipe in place (or navigates back to Recipes if it was a brand-new unsaved draft) |
| DraftBanner | `onToggleVersion(v)` | updates `?v=saved` (`"saved"` or `"draft"`); the same page components swap data in place without remounting. Viewing `?v=saved` is read-only while toggled |
| SortableList | `onReorder(ids)` | page reorders the array in `working` (IDs unchanged) and triggers draft autosave |
| CookedButton (when `cookLog` flag is on) | `onLog` | adds a cook entry; shows Toast with Undo and the logged state (no stars) |
| RatePrompt (when `cookLog` flag is on) | `onSubmit({score, note})` | saves score to the cook entry and optional review note to `personal_notes` linked to that cook entry |
| MyNotes (when `cookLog` flag is on) | `onAdd(text)` | adds a private `personal_notes` entry; NewNotesCard ("Since you last cooked") and list indicator appear next time until "Got it" |
| ActionMenu | `onRun(id)` | runs the registry action for the current context (editing actions disabled offline with reason "Editing needs a connection"; no edit item in the recipe overflow menu) |
| ImageSlot | `onChangeRole`, `onTogglePrint`, `onRemove` | updates the image in `working` |
| AppNav | `onNavigate(route)` | router; Drafts navigates to `/?status=draft` (active when pathname is `/` and `status=draft`), Recipes navigates to `/` and is active on `/` without `status=draft` (never both active); Add and `n` shortcut navigate to `/add` first |
| Toast Undo | `onUndo` | reverts the last action (for example the automatic cook entry after a QR scan) |
| online = false | none | strictly read-only: every editing control (inline affordances, EditSheets, QuickAddLine, Save recipe, Discard draft) is disabled with reason "Editing needs a connection"; OfflineBadge shown in the page header |

## Display rules that cross components
- **Pure copy-on-write:** inline editing affordances and EditSheets are available whenever online and not viewing `?v=saved`. There is no global editing mode and no edit item in the recipe overflow menu.
- **Singular body notes:** one optional body `note: {text, important, doAhead}` lives on each of four entities: recipe root, section, step, and ingredient. A note with `important: true` is rendered highlighted with the `note-important` tokens wherever it appears (recipe root, section, step, print grid). On an ingredient row, `note.text` renders inline after the ingredient name and is highlighted when `note.important` is true (edited via the ingredient EditSheet or inline note action).
- **Before-you-start deduplication:** both `note.doAhead: true` and an ingredient row's `doAhead: true` feed `BeforeYouStart`, deduplicated per item so an ingredient with both flags appears once.
- **Section uses:** ingredients are shown only in the ingredient groups. A section's `uses` stores existing recipe ingredient instance IDs (`IngredientInstanceId[]` in TypeScript, plain strings in JSON, from any group in the same recipe); UI shows "Uses:" followed by Chips for the ingredient names, never amounts.
- **Drafts and Home visibility:** brand-new drafts (no saved recipe behind them) never appear in the default recipe list or search; they appear only in the Drafts filter (`/?status=draft`). Saved recipes with a pending edit draft stay in the Home list with a "Draft pending" badge (list and search show saved content; opening opens the working copy at `/recipes/:id`).
- **Shared row component:** the same `IngredientRow` component renders in view, inline working-copy editing and the print table, differing only by the `mode` prop (`view`, `edit`, `print`).
- **Feature flags:** Ask AI renders only when `aiHelp` is enabled; CookedButton, RatePrompt, MyNotes / NewNotesCard, RediscoverStrip and FinishTheseCard render only when `cookLog` is enabled (off until M6).
