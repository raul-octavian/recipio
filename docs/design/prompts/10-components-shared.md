# Shared component prompts

Give the agent `00-brief.md`, `../tokens.json` and the fixtures, plus ONE card below. Each card lists everything to build. "Render" lists the states the `.states.tsx` page must show.

---
## AppNav
**Purpose:** main navigation. One 4-item config, three layouts chosen by width.
**Props:** `items: {id, label, icon, route}[]` (default 4 items: Recipes `BookOpen` -> `/`, Add `Plus` -> `/add`, Drafts `FilePen` -> `/?status=draft`, Settings `Settings` -> `/settings`; no numeric count badge on Drafts), `activeId` (derived from pathname and query param: Recipes active on `/` without `status=draft`, Drafts active on `/` when `status=draft` -- never both active at once), `onNavigate(route)`, `categoryTree?` (desktop only, see CategoryTree), `userName`.
**Phone (under 768):** fixed bottom bar, height 64 plus the bottom safe area, `bg-surface`, top border `border-line`. Four equal tabs (Recipes, Add, Drafts, Settings -- no 5th tab), each at least 44 x 44. Icon 20 over label `xs` medium. Active tab: icon inside a pill 56 x 28 `bg-accent-soft`, icon and label `text-accent`. Inactive: `text-ink-muted`. The Add tab's icon sits in a filled circle 40 px `bg-accent text-accent-ink` and does not change when active. No numeric count badge is shown on the Drafts tab (pending count appears only on the Home Drafts filter chip).
**Tablet (768 to 1023):** left rail 72 wide, `bg-surface`, right border `border-line`. Same four items stacked, icon over `xs` label, 64 high each, active uses the same pill.
**Desktop (1024 and up):** left sidebar 264 wide, `bg-surface`, right border `border-line`, padding 16. Top: app name "Recipe Book" in serif `xl`. Then a full-width primary Button "Add recipe" with Plus icon (navigates to `/add`). Then nav rows (44 high, icon + label `base`, radius md) for the same items; active row `bg-accent-soft text-accent` (Drafts opens `/?status=draft`, no numeric badge count on Drafts). Under Recipes, the `categoryTree` in `browse` mode followed by links to "Organise" (`/organise`) and "My ingredients" (`/organise/ingredients`). Bottom: user name `sm` and a Settings row.
**Render:** phone, tablet, desktop; Recipes active (`/` without `status=draft`); Drafts active (`/?status=draft`, Recipes inactive); Settings active; light and dark.
**Accessibility:** `<nav aria-label="Main">`, active item `aria-current="page"`.
**Do not:** add a search field, a logo image, a 5th bottom tab, or a numeric badge count on Drafts; do not hide labels on phone; do not mark Recipes and Drafts active at the same time.

---
## PageHeader
**Purpose:** top bar of every page.
**Props:** `title`, `onBack?`, `actions?` (up to 2 icon buttons plus an optional overflow menu), `search?: {value, onChange, placeholder}`, `offline?: boolean`, `sticky = true`.
**Anatomy phone:** height 56 plus top safe area, `bg-paper`, bottom border `border-line` only after the page scrolls. Left: back icon button 44 (`ArrowLeft`) if `onBack`. Title: serif, 20/28 semibold, one line, truncated. Right: actions as 44 px icon buttons; overflow is `MoreVertical` opening a Popover menu. If `offline`, the `StatusBadge` offline variant sits left of the actions.
**Search variant:** a second row, 56 high, containing an Input (height 44, `bg-surface`, `border-line`, radius md, leading `Search` icon, clear button when not empty, placeholder "Search recipes").
**Desktop:** one row of 72. Title serif `title-page` (28/34). Search Input is centered, max width 480, in the same row.
**Render:** title only; with back; with actions and overflow; with search; offline; a very long title (truncates); light and dark; phone and desktop.
**Do not:** show tabs or breadcrumbs here.

---
## TwoColumn
**Purpose:** the desktop recipe layout; one column on phone and tablet.
**Props:** `left`, `right`, `stickyLeft = true`.
**Rules:** under 1024: stacked, `left` first, full width, horizontal padding 16. From 1024: container max width 1160 centred, padding 24, CSS grid `380px 1fr`, gap 48; the right column has `max-width: 680px` for reading. When `stickyLeft`, the left column is `position: sticky; top: 88px` (below the header and toolbar) and scrolls on its own if taller than the viewport.
**Render:** phone, desktop; short left, tall left (internal scroll).
**Do not:** add borders or backgrounds to the columns.

---
## EditSheet
**Purpose:** every edit pop-up. A bottom sheet on phones and a dialog on larger screens. One component.
**Props:** `open`, `title`, `children`, `onSave`, `onCancel`, `saveLabel = "Save"`, `saveDisabled`, `size = "md"` (dialog width 520, `lg` 640), `danger?: {label, onClick}` (optional destructive text button at the left of the footer, for example "Delete ingredient").
**Under 768:** bottom sheet, full width, max height 90% of the viewport, radius `lg` on the top corners, `bg-surface`, shadow `overlay`. A drag handle 40 x 4 `bg-line` centred 8 from the top. Header: title serif `lg` semibold, close icon button 44 at the right. Content scrolls. Sticky footer: Cancel (ghost) and Save (primary), side by side, each flex 1, 48 high, gap 12, padding 16 plus bottom safe area; `danger` button appears above them as a full-width text button in `text-danger`. Slides up in 250 ms.
**768 and up:** centred dialog of the given width, radius `lg`, shadow `overlay`, same header and footer; footer right-aligned (Cancel then Save, each auto width, 44 high); `danger` at the left. Fades in 150 ms.
**Backdrop:** `bg-ink/40`.
**Behaviour:** Escape and backdrop click call `onCancel`; focus is trapped and returns to the trigger; Save is a submit button of a form wrapping the children. Clicking "Save" applies the edited values to the local working copy only -- the first change creates the draft and triggers the 2-second debounced server autosave, and the user promotes the draft via "Save recipe" in the DraftBanner. When offline (or viewing the saved version via `?v=saved`), editing controls are disabled with reason "Editing needs a connection".
**Render:** short content, long scrolling content, with `danger`, with Save disabled, phone and desktop, light and dark.
**Do not:** nest sheets; add steps or tabs inside.

---
## ConfirmDialog
**Purpose:** confirm leave, discard or delete.
**Props:** `open`, `title`, `message`, `confirmLabel`, `cancelLabel = "Cancel"`, `destructive = false`, `onConfirm`, `onCancel`.
**Layout:** always a centred dialog (also on phone), width min(90vw, 400), radius `lg`, padding 24, `bg-surface`, shadow `overlay`. Title serif `lg`; message `base` in `text-ink-muted`. Buttons: on phone stacked full width, confirm first (48 high) then cancel as ghost; from 768 in a row at the right, cancel then confirm (44 high). Destructive confirm uses `bg-danger text-paper`; otherwise primary.
**Render:** normal and destructive; long message; phone and desktop; light and dark. Sample: title "Leave without saving?", message "You have changes that are not saved.", confirm "Leave", cancel "Keep editing".
**Do not:** add icons or illustrations.

---
## Toast (with Undo)
**Purpose:** brief feedback.
**Props:** `message`, `action?: {label, onClick}`, `duration = 5000` (8000 when an action exists), `onDismiss`.
**Layout:** inverse colours `bg-ink text-paper`, radius md, padding 12 16, `sm`, shadow `overlay`. Phone: fixed, horizontally centred, 16 above the bottom tab bar (64 plus safe area), width calc(100% minus 32), max 420. Desktop: bottom centre, 24 from the bottom. Action: text button `font-medium underline text-paper`, min 44 high.
**Behaviour:** `role="status"`, announced politely; swipe down to dismiss on touch; pauses its timer on hover.
**Render:** message only; with Undo; long message; light and dark.
**Do not:** use coloured text on the dark surface (contrast); stack more than one toast.

---
## StatusBadge
**Purpose:** tiny status label.
**Props:** `variant: "draft" | "draft-pending" | "offline" | "saved"`, `label?` (defaults below).
**Style:** height 24, padding 0 8, radius full, `xs` medium, icon 14 plus 4 gap. draft: `bg-accent-soft text-accent`, `FilePen`, "Draft". draft-pending: same colours, no icon, "Draft pending". offline: `bg-sunken text-ink-muted border border-line`, `WifiOff`, "Offline". saved: `bg-sunken text-success`, `Check`, "Saved".
**Render:** all four, light and dark. Not interactive.

---
## Chip
**Purpose:** tags, filters, optional header items, "uses" references.
**Props:** `variant: "filter" | "tag" | "action" | "reference"`, `label`, `selected?`, `icon?`, `onClick?`, `onRemove?`, `count?`.
**Style:** height 32 with an invisible hit area to 44, padding 0 12, radius full, `sm` medium. filter unselected: `bg-surface border border-line text-ink`; selected: `bg-accent text-accent-ink`. tag: `bg-sunken text-ink`, with a 16 px `X` button when `onRemove`. action: dashed `border-line`, `text-ink-muted`, leading `Plus` 16, hover `bg-sunken`. reference: `bg-sunken text-ink-muted`, `xs`, height 24, not interactive. `count` shows as a muted number after the label.
**Render:** each variant and state (hover, focus, selected, with count, with remove), a row that wraps and a row that scrolls horizontally, light and dark.

---
## EmptyState
**Props:** `icon`, `title`, `text`, `action?: {label, onClick}`, `variant: "page" | "inline"`.
**Page:** centred column, max width 320, vertical gap 16. Icon 40 in `text-ink-muted` inside a 72 circle `bg-sunken`; title serif `lg`; text `base` `text-ink-muted`; one primary Button below. Inline: no circle, text centred `sm`, action as text button.
**Render with these samples:** first run (BookOpen, "Add your first recipe", "Type it in to start your collection.", action "Type it in"; in the app, first-run creation actions are filtered by feature flags from `src/app/config/features.ts`); no results (SearchX, "Nothing found for cinnamon", "Try fewer filters.", action "Clear filters"); nothing waiting (Inbox, "Nothing waiting", "Drafts you start will show up here.", no action); not available offline (WifiOff, "Not available offline", "Open this recipe once while online to read it here.", no action); error (AlertCircle, "Something went wrong", "Reload the page to try again.", action "Reload").
**Render (untouched client-only recipe reload):** FilePen, "This new recipe wasn't started", "Start a new recipe to add it to your book.", action "Start a new recipe" (plus Back to Recipes).

---
## SortableList
**Purpose:** reorder items by drag, keyboard or menu. A wrapper; the data stays with the parent.
**Props:** `items: {id}[]`, `renderItem(item, {dragHandle, isDragging})`, `onReorder(ids: string[])`, `handle = true`.
**Layout:** each row has a drag handle at its left, `GripVertical` 20 in `text-ink-muted`, hit area 44 x 44, `cursor-grab`; while dragging the row lifts with shadow `raised`, `bg-surface`, and a drop line 2 px `bg-accent` shows the target position. A row's overflow menu always contains "Move up" and "Move down" (the fallback for people who cannot drag).
**Keyboard:** Space or Enter picks up, arrow keys move, Space drops, Escape cancels; a polite live region announces "Moved step 3 to position 1".
**Render:** a list of five ingredient rows; idle; mid-drag; keyboard pick-up; first and last item (disabled move buttons); light and dark; phone width.
**Do not:** allow free dragging outside the list.

---
## ActionMenu and CommandPalette
**ActionMenu props:** `actions: {id, label, icon, shortcut?, disabledReason?, destructive?}[]`, `onRun(id)`, `trigger: "button" | "context"`.
**Layout:** an overflow button (`MoreVertical`, 44) opens a Popover menu (`bg-surface`, shadow `overlay`, radius md, rows 44 high, icon 20 then label, shortcut right in `xs text-ink-muted`). Right-click or long-press on the same row opens the same menu at the pointer. Destructive items use `text-danger` after a divider. Disabled items are shown dimmed with the reason in `xs` underneath ("Editing needs a connection"). On phones the header "Actions" button opens the same list as a bottom sheet.
**CommandPalette props:** `actions`, `open`, `onRun`. A centred dialog width 560, an Input "Type an action" height 48, a list of up to 8 matching actions with icon, label and shortcut, the active row `bg-accent-soft`. Opens with Ctrl or Cmd+K.
**Render:** menu on a recipe screen (Print, Add note, Open source, Share, Delete -- editing happens inline on the page, never via a menu action), menu on the home screen (New recipe, Organise, My ingredients), disabled item with a reason ("Editing needs a connection"), the palette with a query, phone sheet and desktop popover; light and dark.
**Rule:** actions come from one registry; never hard-code a menu's items. On the recipe screen, there is no edit entry in the recipe overflow menu (inline editing affordances and EditSheets are available directly when online and not viewing `?v=saved`). On the home screen, the overflow menu includes "New recipe" (`/add`), "Organise" (`/organise`), and "My ingredients" (`/organise/ingredients`); on desktop, the left sidebar also links to Organise and My ingredients under Recipes.
