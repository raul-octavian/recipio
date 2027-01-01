# Drafts filter on the home list

Spec: ../specs/drafts-and-saving.md
Depends on: drafts-and-saving-06, organising-and-search-05

## Outcome
The home list has a URL-driven drafts filter at `/?status=draft` that both the AppNav Drafts item and the Home Drafts chip use, so the active state never drifts. Brand-new drafts appear only inside this filter, while a saved recipe with a pending edit draft stays in the normal list with a "Draft pending" badge.

## First test (write it red first)
In a Vitest component test, navigating to `/?status=draft` lists the pending drafts, and the plain home list shows the saved recipe (with its "Draft pending" badge) but not a brand-new draft.

## Acceptance criteria
- [ ] The drafts filter is URL-driven at `/?status=draft`: the AppNav Drafts item and the Home Drafts chip both navigate to it and read it, so the active state is derived from the URL and never drifts
- [ ] The pending count is shown on the Drafts chip only; the AppNav Drafts item carries no numeric badge
- [ ] Brand-new drafts (no saved recipe behind them) never appear in the main recipe list or in search, and appear only in the drafts filter
- [ ] A saved recipe with a pending edit draft DOES stay in the normal Home list with a "Draft pending" badge - list and search use the saved content - and also appears in the drafts filter
- [ ] Opening any listed item goes to `/recipes/:id`, which shows the working copy; `?v=saved` shows the saved version instead
- [ ] The empty state reads "Nothing waiting"
- [ ] Vitest component tests cover the URL-driven active state, the chip-only count, the "Draft pending" badge and the empty state

## Likely files
- src/app/home/DraftsFilter.tsx
- src/app/home/DraftsFilter.test.tsx
- src/app/home/DraftPendingBadge.tsx

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
