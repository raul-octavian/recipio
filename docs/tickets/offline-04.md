# Not-available message and editing disabled offline

Spec: ../specs/offline.md
Depends on: offline-03, drafts-and-saving-06

## Outcome
Offline the app stays honest and calm: a cached recipe can still be read, scaled and unit-switched, every editing control is disabled with a reason that touch, keyboard and screen-reader users can all read, and an uncached recipe shows a plain "This recipe is not available offline" message instead of a blank page or a raw error.

## First test (write it red first)
With the online value forced to false, an uncached recipe renders the not-available message with a link back to the recipe list, and the editor controls on a cached recipe are disabled with the reason "Editing needs a connection" while no server write is fired.

## Acceptance criteria
- [ ] `OnlineProvider` plus a `useOfflineGuard()` hook in `src/app/offline/` expose the online boolean from `offline-03` together with the reason string "Editing needs a connection". Editor components read it through context, so a test can force the value to false.
- [ ] With online false the editing controls on `/recipes/:id` are disabled: inline title and step inputs, QuickAddLine and the add chips, EditSheet triggers, row-menu edit actions, image controls, "Save recipe", "Discard draft" and the autosave trigger. A component test renders the editor inside the provider with a false value and asserts both that the controls are disabled and that no mocked save, discard or autosave call was made.
- [ ] The reason is available to everyone, not on hover only: visible helper text "Editing needs a connection" near the draft banner, plus `aria-describedby` and `title` on each disabled control, so screen-reader users and phone users get the same explanation.
- [ ] Reading still works offline on a cached recipe: viewing the saved recipe, portions scaling and the Metric / Imperial / Original unit switch are fully usable with online false. A component test scales and switches units while the provider value is false, using only the pure domain functions and no network.
- [ ] Opening an UNCACHED recipe URL while offline renders the calm message "This recipe is not available offline" with a primary action "Back to recipes" (-> `/`). No blank white screen, no raw error and no stack detail, matching the `offline-uncached` state in P3 and P10 of docs/design/prompts/20-pages.md.
- [ ] When nothing is cached on the device at all, the message instead gives the helpful guidance "Connect to load your recipes" with a retry action that re-runs the connectivity check, so she is never left with an empty screen and no explanation.
- [ ] While offline the saved recipe list renders from the offline cache with the same rows it shows online (from `offline-02`) and is read-only; opening a row goes to `/recipes/:id`, which serves the cached body.
- [ ] The local draft recovery backup never enables offline editing: no edit path, no draft write and no queued offline save is added here, and editing controls stay disabled even when a backup exists on the device.
- [ ] Component tests (Vitest + jsdom + React Testing Library) cover the uncached message, the disabled controls with their accessible reason, offline scaling and unit switching, and the no-server-write assertion.

## Likely files
- src/app/offline/OnlineProvider.tsx
- src/app/offline/OnlineProvider.test.tsx
- src/app/offline/useOfflineGuard.ts
- src/app/components/NotAvailableOffline.tsx
- src/app/components/NotAvailableOffline.test.tsx

## Estimate
About 220 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
