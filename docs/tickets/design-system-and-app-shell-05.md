# Feedback components: Toast with Undo, StatusBadge, EmptyState, Chip

Spec: ../specs/design-system-and-app-shell.md
Depends on: design-system-and-app-shell-03, design-system-and-app-shell-06

## Outcome
The shared feedback pieces exist with token styles, Storybook stories and registry entries.

## First test (write it red first)
In a Vitest component test, clicking Undo in a toast calls the handler once and dismisses the toast.

## Acceptance criteria
- [ ] Toast has an Undo action that fires once and dismisses the toast; it supports Save feedback and QR cook auto-log undo without an extra cook-confirmation banner
- [ ] StatusBadge has Draft, Draft pending, Offline and Saved variants
- [ ] EmptyState has a title, text and optional action in page and inline variants
- [ ] EmptyState renders only supplied actions; first-run callers filter creation options by feature flags, so unbuilt ways are hidden rather than shown disabled
- [ ] Chip has its specified variants and an optional remove action
- [ ] Each component has a Storybook story in light and dark and a registry entry in this PR
- [ ] Built from the Toast, StatusBadge, EmptyState and Chip cards in docs/design/prompts/10-components-shared.md; the states page matches the cards

## Likely files
- src/components/Toast.tsx
- src/components/StatusBadge.tsx
- src/components/EmptyState.tsx
- src/components/Chip.tsx
- src/components/feedback.stories.tsx
- docs/design/components.md

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
