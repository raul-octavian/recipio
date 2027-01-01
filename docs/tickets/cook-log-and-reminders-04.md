# Close prompt after half the prep time

Spec: ../specs/cook-log-and-reminders.md
Depends on: cook-log-and-reminders-02, design-system-and-app-shell-04

## Outcome
Navigating away in-app from a recipe open for at least half its prep time (when not yet cooked this session) shows a one-time, non-blocking prompt asking whether she cooked it.

## First test (write it red first)
Navigating away in-app after 60% of the recipe's prep time shows the prompt once (and does not show it again if dismissed in the same session); after 20% it does not show, and a recipe with no prep timing never prompts.

## Acceptance criteria
- [ ] Pure TypeScript visible-time accumulator and threshold helper live in `src/domain/cooklog/openTime.ts` (zero DOM/browser-storage imports) with an injected `now` clock so Vitest advances time deterministically without real timers
- [ ] Visible time pauses accumulating while the browser tab is hidden (wired via `document.visibilitychange` in `src/app/cooklog/useClosePrompt.ts`), and the threshold rule is explicit and deterministic: half of the recipe's prep minutes (the timing entry whose label matches `/^prep/i`); if a recipe has no prep-labelled timing entry, NO close prompt is shown
- [ ] Triggers ONLY on in-app back or navigation away when accumulated visible open time >= threshold AND no cook has been logged for this recipe in this session (browser tab close or refresh cannot reliably show a custom prompt and is explicitly not promised)
- [ ] Renders through `ConfirmDialog` (`design-system-and-app-shell-04`) ONLY when the `cookLog` feature flag in `src/app/config/features.ts` is `true` (Vitest tests run both flag off -> no prompt and flag on -> prompt shown via the exported test override helper from `design-system-and-app-shell-07`)
- [ ] Offers three choices without ever blocking navigation: "Log it & leave" (logs a cook via the shared `logCook` helper from `cook-log-and-reminders-02`, working offline via queue too, and continues navigation), "Just leave" (continues navigation without logging), and "Stay" / Cancel (stays on the recipe page); shown at most ONCE per recipe open session (dismissing or acting sets a session snooze flag so it never nags again on subsequent navigation in that session)

## Likely files
- src/domain/cooklog/openTime.ts
- src/domain/cooklog/openTime.test.ts
- src/app/cooklog/useClosePrompt.ts
- src/app/cooklog/useClosePrompt.test.tsx

## Estimate
About 150 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
