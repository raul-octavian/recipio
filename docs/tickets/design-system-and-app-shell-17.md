# Timing and oven components: TimingChip and OvenBadge

Spec: ../specs/design-system-and-app-shell.md
Depends on: design-system-and-app-shell-11

## Outcome
TimingChip and OvenBadge render recipe timings and oven settings with token styles, Storybook stories and registry entries.

## First test (write it red first)
In a Vitest component test, TimingChip formats 40 min as '40 min' and 150 min as '2 h 30 min'.

## Acceptance criteria
- [ ] TimingChip accepts a label and numeric minutes and formats durations under 60 as minutes, whole hours as hours, and mixed durations as hours plus minutes (40 min, 2 h, 2 h 30 min)
- [ ] OvenBadge accepts a numeric temperature, C or F, a display unit and preheatFirst; it displays the temperature in the selected C/F unit, rounding converted Fahrenheit to the nearest 5, and shows 'Preheat first' when requested
- [ ] Both components use design tokens and accessible labels, and each has light/dark Storybook stories and a registry entry in docs/design/components.md in this PR
- [ ] Built from the TimingChip and OvenBadge cards in docs/design/prompts/11-components-recipe.md

## Likely files
- src/components/recipe/TimingChip.tsx
- src/components/recipe/OvenBadge.tsx
- src/components/recipe/timing-oven.stories.tsx
- src/components/recipe/TimingChip.test.tsx
- src/components/recipe/OvenBadge.test.tsx
- docs/design/components.md

## Estimate
About 120 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
