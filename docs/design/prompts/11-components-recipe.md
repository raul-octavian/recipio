# Recipe component prompts

Same use as the shared cards: `00-brief.md` + `../tokens.json` + fixtures + ONE card. Use only approved shared components (Chip, StatusBadge, EditSheet, Toast, EmptyState) and earlier recipe components named in the card.

---
## RecipeHeader
**Purpose:** top of the recipe page: image, title, key facts.
**Props:** `recipe: {title, category, servings, timings, oven, image, hasSource, cook?}`, `displayUnit`, `showCookLog?: boolean`, `readOnly?: boolean`, `onOpenSource`, `onEdit`.
**Hero:** full width; height 220 on phone, 320 from 1024; image `object-cover` (placeholder block `bg-sunken` with Image icon). A solid scrim `bg-ink/50` over the image. Bottom left, padding 16 (24 from 1024): category breadcrumb `xs` `text-paper/80` ("Cakes & bakes > Holiday"), then the title in serif, phone 30/36, desktop 40/48, semibold, `text-paper`, maximum 3 lines. Top right: if `hasSource`, an icon button 44 (`Link`, 20) in `text-paper` that calls `onOpenSource`; it is small and unobtrusive and does not look like a primary action.
**No image:** the hero is `bg-accent-soft`, min height 120, title in `text-ink`, no scrim, the source icon in `text-ink-muted`.
**Facts row** (below the hero, padding 16): left side wraps: servings (`Users` icon, "12 servings"), TimingChip for each timing, then the total "3 h 40 min total" in `sm text-ink-muted`; the OvenBadge on its own line below. From 1024, when `showCookLog` is true (`cookLog` feature flag enabled, off until M6), the right side shows the derived cook summary (for example "Cooked 3 times - 4.7") in `sm text-ink-muted`. A ghost Button "Edit details" (`Pencil`) at the end of the row opens the header details `EditSheet` (hidden or disabled with reason "Editing needs a connection" when `readOnly` is true, i.e. offline or viewing `?v=saved`).
**Render:** cozonac with image; pancakes without image and without oven; very long title; with and without source; with `showCookLog` true and false; phone and desktop; light and dark.
**Do not:** put the details control over the image; use gradients.

---
## TimingChip and OvenBadge
**TimingChip props:** `label`, `minutes`. Style: height 36, padding 0 12, `bg-surface border border-line`, radius md; label `xs text-ink-muted`, value `sm font-medium text-ink`, side by side with 6 gap. Format: under 60 "40 min"; whole hours "2 h"; otherwise "2 h 30 min".
**OvenBadge props:** `temperature`, `unit: "C" | "F"`, `displayUnit`, `preheatFirst`. Style: height 36, padding 0 12, `bg-accent-soft`, radius md, `Flame` icon 16 `text-accent`, "170 C" `sm font-medium text-ink`; when `preheatFirst`, a second part "Preheat first" `xs font-medium text-accent` after a thin divider. Converts to the display unit (170 C = 340 F, rounded to the nearest 5).
**Render:** chips for 40 min, 2 h 30 min, 50 min, 1 h; OvenBadge with and without preheatFirst, in C and F; light and dark.

---
## BeforeYouStart
**Purpose:** auto-built strip of things easy to miss.
**Props:** `items: {id, kind: "oven" | "ingredient" | "note", text}[]`.
**Layout:** container `bg-surface border border-line rounded-lg`, padding 16. Heading "Before you start" in sans `sm font-semibold text-ink`. Below, a list of items 8 apart; each row has a Checkbox (44 hit area, local only, not stored) and text `base`; oven items start with a `Flame` icon in `text-accent`. Built automatically from oven `preheatFirst`, ingredient rows with `doAhead: true` (showing `note.text` when present), and any body `note` with `doAhead: true`, deduplicated per item so an ingredient with both flags appears once. Text samples: "Preheat the oven to 170 C", "Butter: room temperature", "Eggs: room temperature". Ticking an item makes its text `text-ink-muted` with line-through.
**Empty:** renders nothing.
**Render:** three items; one item; none; one ticked; long text wrapping; light and dark.

---
## PortionsControl and UnitSwitch (and RecipeToolbar)
**PortionsControl props:** `value`, `servingsPerPortion`, `onChange(n)`. Layout: label "Portions" `sm font-medium`, below it `sm text-ink-muted` "makes 12 servings" (`servings` x `value`). Stepper: `-` button 44, value `lg font-semibold` (tabular, min width 48, centred, tap opens a numeric Input with `inputMode="decimal"`), `+` button 44. Steps of 0.5, minimum 0.5, maximum 20. When value is not 1, a text button "Reset" appears. Below the stepper, preset Chips (filter): 0.5, 1, 1.5, 2, 3 (selected when equal).
**UnitSwitch props:** `value: "original" | "metric" | "imperial"`, `onChange`. A shadcn Tabs list styled as a segmented control, height 40, three equal segments "Original", "Metric", "Imperial"; selected segment `bg-accent text-accent-ink`. Switching units converts for display only and never changes stored amount or unit; approximate cross-dimension results (via catalog density) show `~` with a read-only original amount+unit label beside them, and switching back to "Original" hides that label.
**RecipeToolbar props:** `portions`, `units`, `showAskAI?: boolean`, callbacks. Sticky below the PageHeader (`top` equals the header height), `bg-paper`, bottom border `border-line`, padding 12 16, height 72. Phone: PortionsControl stepper at the left (presets hidden), a Popover button "Units" (`Ruler`) at the right that contains UnitSwitch. From 1024: stepper, presets and UnitSwitch inline on one row. Also holds optional trailing icon buttons (Print `Printer`, and Ask AI `Sparkles` only when `showAskAI` is true, i.e. `aiHelp` feature flag enabled).
**Render:** value 1; 1.5; 3; with Reset; each unit option; with and without Ask AI (`aiHelp` on/off); the toolbar on phone and desktop; light and dark.
**Do not:** show scaled numbers in this component; the page does that.

---
## AmountUnitInput
**Props:** `value: {amount: string, unit: string}`, `onChange`, `approximateOf?: {amount, unit}`, `densityAvailable?: boolean`, `error?`.
**Layout:** amount Input (`inputMode="decimal"`, width 96, height 44; accepts decimals and fractions such as `1/2` or `1 1/2`, converted to numbers immediately at parse time) and unit Select (width 136, height 44) side by side, 8 gap, labels "Amount" and "Unit" above each in `sm font-medium`. The unit Select offers the 12 canonical units (`g`, `kg`, `oz`, `lb`, `ml`, `l`, `tsp`, `tbsp`, `cup`, `fl oz`, `pieces`, `pinch`) plus a "Custom..." option that shows a free-text unit Input (custom/unknown units are never guessed or converted).
**Editor unit-change behaviour** (local form state until EditSheet "Save" applies to the working copy):
- Same-dimension canonical units (for example `200 g` -> `kg` = `0.2`): converts `amount` numerically.
- Cross-dimension canonical units (weight <-> volume) when the linked catalog ingredient has a known density (`densityAvailable` true): converts via density, shows an approximate note (`~`) inside the sheet, and shows the read-only original amount+unit preview pill.
- Cross-dimension without density, or to/from a custom/unknown unit: clears `amount`, focuses the amount input, and shows hint `"Enter the amount for the new unit"` (never keeps the previous number for the new unit).
**Approximate original:** when `approximateOf` is set inside the editor, a read-only pill under the row, `xs text-ink-muted bg-sunken rounded-full px-8 h-24`, text `"from 3 cups"`. This preview field inside the editor is removed as soon as the user edits the numeric amount field in that editor form (the parent clears the prop).
**Error:** message `xs text-danger` under the row with an `AlertCircle` icon.
**Render:** empty; filled `200 g`; custom free-text unit; with `approximateOf` (removed when amount is edited); same-dimension unit change; cross-dimension with density; cross-dimension without density (amount cleared and input focused); with error; disabled; light and dark; phone width.

---
## QuickAddLine
**Props:** `onSubmit(text)`, `preview?: {ok: boolean, amount?: number, unit?: string, name?: string, linked?: boolean}`, `linkState?: {status: "linked" | "unlinked" | "ambiguous", matchedName?: string, onLink?: () => void, onCreate?: () => void}`, `onTextChange`.
**Layout:** one Input height 48, leading `Plus` icon, placeholder `Add ingredient, for example "200 g flour"`, trailing icon button 44 (`CornerDownLeft`, label "Add"). Enter submits and clears the field, keeping focus.
**Parsing:** parses numeric amounts including fractions (`"200 g flour"` -> `amount: 200, unit: "g", name: "flour"`; `"1/2 tsp vanilla"` -> `amount: 0.5, unit: "tsp", name: "vanilla"`; `"1 1/2 cups flour"` -> `amount: 1.5, unit: "cup", name: "flour"` (common unit plurals normalised to canonical units), converted to numbers immediately). Pinch phrases follow one deterministic rule: `"1 pinch salt"` and `"a pinch of salt"` give `{ amount: 1, unit: "pinch", name: "salt" }`, while `"salt to taste"` omits both `amount` and `unit` (`{ amount: undefined, unit: undefined, name: "salt" }`). Unparseable text adds a name-only row (`amount` omitted).
**Live preview & linking:** under the field, a live preview line in `sm text-ink-muted`: `"200 g -> flour"` (showing parsed numeric amount, unit and name); when `ok` is false (unparseable text): `"Will be added as a name only"`. Nothing is shown while the field is empty. After adding, the app layer resolves the parsed `name` against the loaded ingredient catalog (case- and accent-insensitive, plus aliases): an exact normalized match auto-links `ingredientId` (keeping the typed `name` snapshot). When there is no exact match or the match is ambiguous, `ingredientId` stays unset and an inline `"Link or create"` state is shown on the row (Link existing or Create new via `IngredientPicker`).
**Render:** empty; typing `"200 g flour"` with preview; fraction `"1 1/2 cup sugar"`; unparseable `"some salt"` with `"Will be added as a name only"`; exact-match auto-linked state; unmatched inline `"Link or create"` state; light and dark; phone width.

---
## IngredientPicker
**Purpose:** pick one of the user's own ingredients, or create it in one tap. Used in the ingredient sheet and behind QuickAddLine / inline Link or create.
**Props:** `ingredients: {id, name, aliases?, defaultUnit?}[]` (already loaded, filtered on the device; `id` is catalog `ingredientId`), `value?: {ingredientId?, name?}`, `onPick(ingredient)`, `onCreate(name)`, `similar?: (name) => {id, name}[]`.
**Layout:** an Input height 48 (`bg-surface`, `border-line`, radius md, leading `Search` icon), a Popover list below it (`bg-surface`, shadow `overlay`, radius md, max height 280, rows 48 high, `base`). Each row: the name, the default unit in `sm text-ink-muted` at the right. Matching ignores case and accents (for example typing `"faina"` matches `"faina"` and `"făină"`). The last row, when there is no exact match, is `Create "name"` with a `Plus` icon in `text-accent`; if `similar` returns names, show a line above it `sm text-ink-muted` "Did you mean:" followed by reference Chips that pick that ingredient.
**States:** empty list (only the Create row after typing; before typing the text "No ingredients yet. Type a name to add the first."); matches; no match with Create; lookalike warning; unlinked free text shown with a small `StatusBadge`-style "Not linked" and an action "Link or create".
**Render:** the five states with fixture ingredients (flour, butter, eggs, milk, sugar), phone and desktop, light and dark.
**Do not:** make a request per keystroke; the list is local.

---
## IngredientRow and IngredientGroup
**IngredientRow props:** `ingredient: {id, name, note?: {text: string, important?: boolean}, doAhead?: boolean, doesNotScale?: boolean}`, `display: {amount: string, unit: string, approximate?: boolean, original?: string}` (formatted display strings produced by `formatAmount`), `mode: "view" | "edit" | "print"`, `usedIn?: string[]`, `linkState?: "linked" | "unlinked" | "ambiguous"`, `onEdit`, `onEditNote?`, `onLinkOrCreate?`, `onMoveUp`, `onMoveDown`, `onDelete`.
**View:** min height 48, bottom border `border-line` (none on the last). Grid: formatted amount and unit right-aligned in a 96 wide column (`base font-medium text-ink`, tabular figures; display amount/unit strings come from `formatAmount`, decimal only, never `"undefined"`); name `base text-ink` with `note.text` rendered inline after the name in `text-ink-muted` (for example `"plain flour, sifted"`), and highlighted with `bg-note-important text-note-important-ink` when `note.important` is true; at the far right, if `doAhead` is true, a `Clock` icon 16 in `text-accent` with an accessible label "Do ahead"; `doesNotScale` flag carried on the row (shown as a subtle indicator or in the EditSheet). Approximate amounts read `"~ 125 g"` with `xs text-ink-muted` `"from 1 cup"` under it (display conversion only, never mutating stored data). On hover over the unit (desktop) a Tooltip lists `usedIn`: `"Used in: Dough"`.
**Edit:** same inline layout plus an overflow menu button 44 (`MoreVertical`: Edit, Edit note, Move up, Move down, Delete; disabled with "Editing needs a connection" when offline). Unlinked or ambiguous rows show an inline `"Link or create"` action. The whole row is also tappable to open the ingredient EditSheet, and an inline note action edits `note`.
**Print:** height 24, `sm`, no borders except a hairline `border-line`; amount columns are supplied by PrintTable, not this component, so in print mode render the name and `note.text` inline only and accept a `children` slot for the amount cells.
**IngredientGroup props:** `name`, `ingredients`, `mode`, plus the row callbacks, `onRename`, `onDelete`, `onAddQuick(text)`.
**Group:** heading row with the group name in `base font-semibold text-ink` and a count in `sm text-ink-muted`; in inline working-copy editing, a group menu (Rename, Delete group) is shown and a QuickAddLine appears at the end. An empty group shows "No ingredients yet" in `sm text-ink-muted` and the QuickAddLine only.
**Render:** the Dry, Wet and Filling groups from `cozonac.json` in view, inline editing and print modes; a row with inline `note.text` (normal and `important: true` highlighted); a row with `doesNotScale: true`; a row with an approximate amount; a do-ahead row; an unlinked row with inline Link or create; an empty group; light and dark; phone and desktop (list column 380 wide).

---
## NoteCallout
**Props:** `note: {text: string, important: boolean, doAhead?: boolean}`, `context?` (for example "Step 3"), `mode: "view" | "edit" | "print"`, `onEdit`.
**View:** radius md, padding 12 16, `text-base`. normal: `bg-note text-note-ink`, `StickyNote` icon 16. important: `bg-note-important text-note-important-ink`, `AlertCircle` icon 16, and a 4 px left border `border-accent`. `context`, if given, is a first line `xs font-medium` in the same ink colour at 70% opacity. No rotation, no shadow.
**Edit:** adds a pencil icon button 44 at the top right.
**Print:** no fill; `border border-line` radius sm; important notes get a bold "!" in a 16 px square at the left; text `sm`.
**Render:** normal; important; with context; long text (5 lines); inline editing; print mode; light and dark.

---
## ImageSlot
**Props:** `image?: {role: "main" | "step" | "plating" | "original", print: boolean}`, `aspect: "16:9" | "4:3" | "1:1"`, `mode: "view" | "edit"`, `onAdd`, `onChangeRole`, `onTogglePrint`, `onRemove`.
**View:** the image area radius md, `bg-sunken` placeholder with Image icon 24 `text-ink-muted`; `original` images are never rendered in view mode.
**Edit with an image:** controls bar overlaid at the bottom (`bg-ink/60 text-paper`, padding 8, radius md at the bottom): a Select for role (Main, Step, Plating), a Switch labelled "Prints" with a `Printer` icon, a `Trash2` icon button 44.
**Edit empty:** dashed `border-line` box, height 160 for 16:9 and 96 for the others, `Camera` icon and "Add a photo" `sm text-ink-muted`, whole box tappable.
**Render:** each aspect; view; edit with image print on and off; edit empty; light and dark; phone width.

---
## SectionCard and StepItem
**SectionCard props:** `section: {id, title, text, uses: string[], resolvedUses?: {id: string, name: string}[], steps, note?: {text: string, important: boolean, doAhead?: boolean}, images}`, `mode: "view" | "edit"`, `showHeading`, callbacks: `onEditSection`, `onAddStep`, `onEditNote`, `onMoveUp`, `onMoveDown`, `onDelete`, `onEditStep`.
**Stored vs display shape:** stored `section.uses` is `string[]` of recipe ingredient instance IDs (`IngredientInstanceId[]` in TypeScript, referencing instances from any group in the same recipe -- never catalog IDs and never `{id, name}` objects in stored JSON). For rendering, props may pass resolved `{id, name}` labels (`resolvedUses`) so the UI shows ingredient names only. A section has at most one optional `note?: Note` (rendered via `NoteCallout`).
**Anatomy top to bottom:** heading serif `xl` semibold `text-ink` (hidden when `showHeading` is false, which is the case for one untitled section); intro text `base text-ink-muted`; header ImageSlots (one or two across, 4:3); "Uses" row: label `xs text-ink-muted` then reference Chips (names only, no amounts); steps; section `NoteCallout` when `section.note` exists; in inline working-copy editing a row of action Chips ("Add step", "Add note") and a heading menu (Edit section, Move up, Move down, Delete). Vertical gap 16; 32 between sections.
**StepItem props:** `index`, `step: {id: string, text: string, image?, note?: {text: string, important: boolean, doAhead?: boolean}}`, `mode`, `onEdit`, `onEditNote?`.
**Step:** left a number badge 32 x 32 circle `bg-sunken text-ink font-semibold sm`; right the step text `step` size (18/28) `text-ink`; below it the step image (ImageSlot 4:3, max height 240) and the step NoteCallout, both 12 below. Gap between steps 16. Numbers restart in each section. In inline working-copy editing: a pencil icon button 44 at the right.
**Render:** the three sections of `cozonac.json` in view and edit; a section with header image and "Uses" chips; a section with a section `note`; the single untitled section of `pancakes.json` (no heading); a step with image and important note; light and dark; phone and desktop (right column 680).

---
## DraftBanner
**Purpose:** shows that the page is a draft (or viewing the saved version while a draft exists), displays a single autosave status line, and offers "Save recipe", "Discard draft", and the Saved | Draft toggle. It never navigates or remounts the page.
**Props:** `state: "new-incomplete" | "new-ready" | "draft-working" | "viewing-saved" | "just-saved"` (no editing-mode prop), `statusLine: "Unsaved changes" | "Saving..." | "Draft saved just now" | null`, `missing: string[]`, `view: "draft" | "saved"`, `onToggleVersion(v: "draft" | "saved")`, `onSaveRecipe`, `onDiscardDraft`, `online: boolean`.
**Layout:** sticky under the PageHeader, min height 56, padding 12 16, bottom border `border-line`. Row: StatusBadge on the left, message `sm` beside it, single status line `xs text-ink-muted` (only in active draft states, never contradicting the message), and buttons at the right (wrap under the message on phones narrower than 480).
**States:**
- `new-incomplete`: `bg-accent-soft`, badge Draft, message `"Needs: title, 1 ingredient, 1 step"` (from `missing`; on a blank scaffold this text turns into `"Save recipe"` once title, 1 ingredient and 1 step are all present), single status line (`"Unsaved changes"` | `"Saving..."` | `"Draft saved just now"`), secondary/ghost Button `"Discard draft"` (no manual draft-save button).
- `new-ready`: `bg-accent-soft`, badge Draft, message `"Ready to save"`, single status line (`"Unsaved changes"` | `"Saving..."` | `"Draft saved just now"`), primary Button `"Save recipe"` enabled, secondary/ghost Button `"Discard draft"` (no manual draft-save button).
- `draft-working`: `bg-accent-soft`, badge Draft, message `"Draft"`, single status line (`"Unsaved changes"` | `"Saving..."` | `"Draft saved just now"`), two-segment Tabs toggle `"Draft | Saved"` (`view = "draft"` active), primary Button `"Save recipe"` (disabled while `missing.length > 0` or offline), secondary/ghost Button `"Discard draft"` (no manual draft-save button).
- `viewing-saved`: `bg-sunken`, message `"You are viewing the saved version. A draft with changes exists."`, two-segment Tabs toggle `"Saved | Draft"` (`view = "saved"` active), no status line, no editing controls (read-only while viewing saved).
- `just-saved`: `bg-sunken`, badge saved, message `"Saved"`, no buttons, `role="status"` (shown for 3 seconds after Save recipe, then disappears without navigating or remounting).
**Single status line rule:** show exactly one autosave state at a time: `"Unsaved changes"` (only between an edit and autosave completion), `"Saving..."`, or `"Draft saved just now"`. Never display `"Unsaved changes"` together with `"Draft saved just now"`. When offline, buttons are disabled with reason `"Editing needs a connection"`. Buttons are labelled exactly `"Save recipe"` and `"Discard draft"`.
**Render:** each state (including each single status line); phone (390) and narrow (360) wrapping; desktop; light and dark.
**Do not:** add a manual draft-save button; add an editing-mode prop or an edit menu item; display contradictory save-status text; add navigation or a separate "View draft" page.

---
## CategoryTree and TagInput
**CategoryTree props:** `nodes: {id, name, count, children?}[]`, `mode: "browse" | "pick" | "manage"`, `selectedId`, `onSelect`, `onRename`, `onAdd`, `onDelete`.
**Layout:** rows 44 high, radius md, `base`. A parent row has a chevron (`ChevronRight` rotating when open, 44 hit area) and a muted count at the right. Children are indented 24 (one level only). browse: selected row `bg-accent-soft text-accent`. pick: a radio indicator at the left, single selection; parent categories are selectable too. manage: each row shows `Pencil` and `Trash2` icon buttons (44) and the tree ends with an action row "Add category" (`Plus`); a sub-category row "Add sub-category" appears under an open parent.
**TagInput props:** `value: string[]`, `suggestions: string[]`, `onChange`. An Input height 44 with the selected tags as removable tag Chips above it. While typing, a Popover below lists up to 6 existing tags that match (case-insensitive, trimmed); the last row is `Create "new-tag"` when no exact match exists. Enter adds the highlighted row; typing "Italian" shows the existing "italian".
**Render:** browse with Cakes & bakes open; pick; manage; TagInput empty, with 3 tags, with suggestions, with create row; light and dark; phone width, and the browse tree in the 264 sidebar width.

---
## RecipeListItem
**Props:** `recipe: {id, title, category, total, image, tags, cooks?, score?, draftPending?}`, `variant: "list" | "compact"`, `showCookLog?: boolean`, `onOpen`, optional `draftInfo: {missing: string[], waitingDays: number}`.
**list:** a full-width row, min height 88, padding 12, hover `bg-sunken`, bottom border `border-line`. Thumbnail 72 x 72 radius md (placeholder `bg-sunken`, or when there is no image `bg-accent-soft` with the title's first letter in serif `xl text-accent`). Content: title `base font-semibold text-ink` (2 lines max); second line `xs text-ink-muted` `"Cakes & bakes - 3 h 40 min"`; up to two tag Chips (reference size). Trailing: `draft-pending` StatusBadge (`"Draft pending"`) if `draftPending`; when `showCookLog` is true (`cookLog` feature flag on, off until M6) and `score` exists, `"4.7"` `xs text-ink-muted`. Visibility rule: saved recipes with a pending edit draft stay on Home in the normal list with the `"Draft pending"` badge (list and search use saved content; opening opens the working copy at `/recipes/:id`, where `?v=saved` shows the saved version). Brand-new drafts (no saved recipe behind them) do not appear in the main list or search and appear only in the Drafts filter (`/?status=draft`).
**compact:** no thumbnail; title, then `xs text-ink-muted` `"Needs 1 step - waiting 2 days"`; a `Draft` StatusBadge at the right (used in the Drafts filter `/?status=draft`, which shows both brand-new drafts and saved recipes with pending drafts).
**Render:** the five recipes in `home.json` as list; a saved recipe with `"Draft pending"` badge; a title with 3 lines of text; compact for both drafts; light and dark; phone and a two-column desktop grid (each item min width 360).

---
## RediscoverStrip and FinishTheseCard
**Feature flag:** gated behind `cookLog` in `src/app/config/features.ts` (false in POC / off until M6; not rendered when `cookLog` is false).
**RediscoverStrip props:** `items: {id, title, reason, image}[]`, `onOpen`, `onSnooze`, `onDismissAll`.
**Layout:** heading "Rediscover" serif `lg`, a text button "Hide" at the right. A horizontally scrolling row of cards, each 240 x 88, `bg-surface border border-line rounded-lg`, padding 12, thumbnail 56, title `sm font-semibold` (2 lines), reason `xs text-ink-muted`, a `MoreHorizontal` icon button 44 opening a menu (Snooze for a month, Hide). At most 3 cards. Renders nothing when empty.
**FinishTheseCard props:** `items: {id, title, missing, waitingDays}[]`, `onOpen`, `onDiscard`.
**Layout:** `bg-accent-soft rounded-lg` padding 16; heading "Finish these" serif `lg`; up to 3 rows (title `base font-semibold`, "Needs 1 step - waiting 2 days" `sm text-ink-muted`, a ghost "Open" button and a text button "Discard" in `text-danger`). Renders nothing when empty. Discard only calls `onDiscard`; the page shows the ConfirmDialog.
**Render:** both with data from `home.json`; with one item; empty (nothing rendered); light and dark; phone.

---
## CookedButton
**Feature flag:** gated behind `cookLog` in `src/app/config/features.ts` (false in POC / off until M6; not rendered when `cookLog` is false).
**Props:** `cook: {count, average}`, `state: "idle" | "logged"`, `onLog`, `onAddNote`, `onRateLater`.
**idle:** muted line `sm text-ink-muted` `"Cooked 3 times - average 4.7"` (or "Not cooked yet"); below it a full-width Button 48 high, outline style, `ChefHat` icon, label "I cooked this".
**logged:** the button becomes a confirmation row "Cooked today" with `Check`, and under it two text buttons side by side: "Add a note" and "Rate later". There are NO stars here: she cannot judge the taste yet. The page shows a Toast with Undo (and after a QR scan at `/recipes/:id?from=print`, an owner's cook auto-logs once per recipe per day and shows the same Toast with Undo, with no separate confirmation banner).
**Render:** idle with history; idle first time; logged; light and dark; phone width.

---
## PrintTable and NotesGrid
**Print rules (both):** black on white regardless of theme (`print:bg-white print:text-black`), serif for headings, sans for text, body 10.5/15 pt, table 10/14 pt, no shadows or radii larger than `sm`. Page A4 with 15 mm margins (Letter: 0.6 in).
**PrintTable props:** `groups: {name, rows: {name, note?: {text: string, important?: boolean}, cells: {text: string, approximate?: boolean}[]}[]}[]`, `multiples: number[]` (1 to 4 values, default `[1, 1.5, 2, 3]`; amounts formatted by `formatAmount`).
**Layout:** a table with the first column for the ingredient (name and `note.text` on one line) and one right-aligned column per multiple; header cells `"x1"`, `"x1.5"`, `"x2"`, `"x3"` with a caption "portions" above the header group. Group names appear as a full-width row `bg-sunken` semibold. Approximate cells are prefixed `"~"`. Rows have a hairline bottom border. Numbers use tabular figures.
**NotesGrid props:** `notes: {label, text, important}[]` (body notes only; `personal_notes` review notes never print). A heading "Notes" serif 12 pt; a grid of 2 columns (1 when only one note), gap 8; each cell `NoteCallout` in print mode with the label (for example "Eggs", "Step 3 - Knead", "Recipe") in bold `xs` above the text.
**Render:** PrintTable with multiples `[1]`, `[1,2]`, `[1,1.5,2,3]` using the cozonac groups; NotesGrid with 1, 3 and 6 notes; on an A4 sized frame (595 x 842 pt) and screen preview; always on a white page.

---
## RatePrompt
**Feature flag:** gated behind `cookLog` in `src/app/config/features.ts` (false in POC / off until M6; not rendered when `cookLog` is false).
**Purpose:** asks how a dish turned out, a while after cooking. In the app only, one at a time.
**Props:** `recipeTitle`, `cookedAgo` ("4 hours ago"), `onSubmit({score, note})`, `onNotYet`.
**Layout:** card `bg-surface border border-line rounded-lg` padding 16. Title serif `lg` "How did the walnut cozonac turn out?"; line `sm text-ink-muted` "You logged this 4 hours ago."; five star buttons (44 hit area, `Star` 28, filled `text-accent` up to the selected value); an optional Input "Add a note" (stored in `personal_notes` linked to that cook entry, while the score updates `cook_log.score`); row: primary Button "Save" (disabled until a score or a note exists) and a text button "Not yet" that snoozes it.
**Render:** empty; score selected; with note; on Home above the contents and at the top of a recipe page; phone and desktop; light and dark.
**Do not:** show it right after cooking or in a modal.

---
## MyNotes and NewNotesCard
**Feature flag:** gated behind `cookLog` in `src/app/config/features.ts` (false in POC / off until M6; not rendered when `cookLog` is false).
**MyNotes props:** `notes: {id, text, createdAt, fromCook?}[]`, `onAdd(text)` (stored in `personal_notes`, private, never printed, never in drafts or version history).
**Layout:** a collapsible section titled "My notes" (serif `xl`) with a small `Lock` icon and the helper `sm text-ink-muted` "Private. Never printed." Latest note first: text `base`, date `xs text-ink-muted`. At the top an Input "Add a note, for example: next time 30 g less sugar" with an add button 44. Empty: `sm text-ink-muted` "Notes you write after cooking show up here."
**NewNotesCard props:** `notes`, `lastCookedAgo`, `onGotIt`. A card `bg-accent-soft rounded-lg` padding 16: heading `base font-semibold` "Since you last cooked", the notes in `base`, a ghost Button "Got it" (sets `seen_at`). Placed right under BeforeYouStart on the recipe page, so she sees last time's tips before she starts.
**List indicator:** RecipeListItem gets a small `MessageSquare` icon with `aria-label="New notes"` while unseen notes exist.
**Render:** MyNotes with three notes and empty; NewNotesCard with one and two notes; the list item with and without the indicator; light and dark; phone width.

---
## TranslationNotice
**Feature flag:** gated behind `aiHelp` in `src/app/config/features.ts` (false in POC / off until M5).
**Props:** `from`, `to`, `onChecked`.
**Layout:** banner `bg-sunken border border-line rounded-lg` padding 12 16, `Languages` icon, text `sm` "Translated by AI from English to Romanian. Please check the ingredients and quantities.", a ghost Button "I checked it" at the right (wraps below on phones). Shown at the top of a translated draft and recipe until checked.
**Render:** default; narrow; light and dark.
