# Design tokens

**The authoritative values are in `tokens.json`** (every text and background pair checked at 4.5:1 or better in light and dark). This file explains the intent.

Tokens are named values. Components use token names, never raw colours or pixel sizes. Values may be adjusted after the mock-ups (design-system-and-app-shell-01); the contrast test in design-system-and-app-shell-02 keeps any change safe.

## Colour (semantic names, light and dark)
`paper` (page background), `surface` (cards, sheets), `ink` (text), `ink-muted`, `line` (borders), `accent` (primary action), `accent-ink` (text on accent), `note` (sticky-note background for notes), `note-important`, `danger`, `success`, `focus-ring`.
Rule: every text and background pair must reach a contrast ratio of at least 4.5 to 1 (tested in Vitest).

## Type
Base size 16 px minimum. Step text 18 to 20 px. Serif for titles and section headings, plain sans for everything else. Fonts are bundled with the app so they work offline. A scale of sizes from `tokens.json`.

Measured bundle weight (from `design-system-and-app-shell-02`): only Source Serif 4 weights 400/600 and Inter weights 400/500/600 are bundled via `@fontsource`. `vite build` emits 38 woff2 files (~550 KB total on disk across all language subsets), but browsers fetch only matching `unicode-range` subsets (~115 KB latin; ~150 KB latin + latin-ext for Romanian diacritics), with zero external font requests. Touch targets are 44 px minimum on the 4 px spacing grid (`min-h-11` / `min-w-11` = 44 px in Tailwind v4).

## Space, shape, motion
- 4 px spacing grid, scale 4, 8, 12, 16, 24, 32, 48.
- Touch targets at least 44 px.
- Radius: small, medium, large (cards and sheets).
- Elevation: none, raised, overlay.
- Motion: short, with a reduced-motion setting respected.

## Breakpoints
Phone under 768 px, tablet from 768 px up to (not including) 1024 px, desktop from 1024 px (min-width: 1024px).

## Print
Print has its own small token set: black on white, serif, grid lines, no shadows.
