# Mock-ups for the key screens and look-and-feel decision

Spec: ../specs/design-system-and-app-shell.md
Depends on: 

## Outcome
Mock-ups of Home, recipe, blank recipe, EditSheet and the desktop layout exist. They confirm the look and feel and settle routes and P3 working-copy states consistently with docs/design/app-map.md, without separate edit-mode screens.

## First test (write it red first)
Design ticket: no code test; the output is the confirmed mock-ups.

## Acceptance criteria
- [ ] Five screens mocked up on phone and desktop from docs/design/app-map.md, including its routes and blank scaffold
- [ ] P3 mock-ups show working-copy states, never a separate edit-mode screen
- [ ] Home overflow shows Organise and My ingredients; the draft banner shows Save recipe, Discard draft and one autosave status line
- [ ] Look and feel (notebook-tidy or another) confirmed by Raul
- [ ] Decisions written into docs/design/tokens.md
- [ ] Built from docs/design/prompts: the same page cards run on at least two design agents and compared with the README checklist; differences fixed in the prompts, not the output

## Likely files
- docs/design/mockups.md
- docs/design/tokens.md

## Estimate
No production code. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
