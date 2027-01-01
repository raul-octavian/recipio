# AI action counter: visible in settings

Spec: ../specs/ai-help.md
Depends on: ai-help-01, accounts-and-data-07

## Outcome
She sees how many AI actions she has used this month, read-only, inside the AI group of `/settings`.

## First test (write it red first)
With the `aiHelp` flag forced true through the exported flag override helper and a mocked counter read returning 3, the row "AI actions this month" renders in the `/settings` AI group with 3 right-aligned and the helper text "Resets on the 1st (UTC)"; with the flag false the component renders nothing.

## Acceptance criteria
- [ ] `src/app/settings/AIUsageSection.tsx` exports the Settings AI usage row and renders it inside the `/settings` AI group created by `accounts-and-data-07` (this ticket fills that group counter slot); the row is labelled exactly "AI actions this month" with the current count right-aligned and the muted helper text exactly "Resets on the 1st (UTC)" - UTC is stated in the helper itself and matches the month key from `ai-help-01`
- [ ] The counter shows ONLY when the `aiHelp` flag from `src/app/config/features.ts` is TRUE; with the flag false the component returns null and the AI group stays hidden by the `accounts-and-data-07` shell. Component tests cover both states using the exported flag override helper from that flag module, with no environment variable editing
- [ ] The count is read with an RLS-scoped SELECT of the caller own `ai_action_counts` row for the current UTC month, through the typed mapper layer in `src/db/`; a missing row renders 0, so a new month before the first action shows 0 instead of loading forever
- [ ] A load error shows the calm inline message "Usage unavailable right now" in place of the number, never throws, never blocks or delays the rest of the Settings page, and is not sent to Sentry as a bug
- [ ] The browser NEVER writes the counter: there is no insert, update or delete call in this component, and a test asserts the mocked Supabase client received no write call while rendering and while the flag was toggled
- [ ] The loading state is calm (a small placeholder, never a spinner taking over the page) and no stale count from another user or another month is shown

## Likely files
- src/app/settings/AIUsageSection.tsx
- src/app/settings/AIUsageSection.test.tsx
- src/db/aiUsage.ts
- src/app/settings/SettingsPage.tsx

## Estimate
About 110 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
