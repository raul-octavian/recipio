# Reminder selection logic (domain, injected clock)

Spec: ../specs/cook-log-and-reminders.md
Depends on: foundation-01

## Outcome
Pure TypeScript domain functions deterministically select forgotten saved recipes, waiting drafts and due unrated cook entries from plain inputs and an injected clock.

## First test (write it red first)
With an injected clock, a saved recipe idle for 100 days is selected (up to 3, excluding snoozed items and never drafts), a draft older than 7 days lands in `weekPlus` without side effects, and an unscored cook logged 4 hours ago is due while one logged 2 hours ago is not.

## Acceptance criteria
- [ ] Pure TypeScript domain module `src/domain/cooklog/reminders.ts` has zero React, Supabase, DOM or browser-storage imports and ZERO `Date.now()` calls — every function accepts an explicit `now: Date` and plain domain input structs (never raw Supabase rows)
- [ ] Exports named constants: `THRESHOLD_IDLE_DAYS = 90`, `THRESHOLD_UNCOOKED_DAYS = 30`, `MAX_FORGOTTEN = 3`, `DRAFT_WEEK_DAYS = 7`, `DRAFT_MONTH_DAYS = 30`, and `DEFAULT_RATE_DELAY_MS = 3 * 60 * 60 * 1000` (3 hours)
- [ ] `selectForgottenRecipes(items: { recipeId: string; savedAt: Date; lastOpenedAt?: Date | null; lastCookedAt?: Date | null; snoozedUntil?: Date | null }[], now: Date): string[]` takes saved recipes only (drafts are never passed in and never selected as recipes): excludes any item with `snoozedUntil != null && snoozedUntil.getTime() > now.getTime()`; computes activity date as the latest of `lastOpenedAt` and `lastCookedAt` when present; includes a recipe if EITHER `now - activityDate >= 90 days` OR (`lastCookedAt == null` AND `now - savedAt >= 30 days`); returns at most 3 (`MAX_FORGOTTEN`) IDs ordered by oldest activity first (never-active items first by oldest `savedAt`) with deterministic `recipeId` ascending tie-break, with boundary tests at 30 days and 90 days minus 1 ms vs plus 1 ms
- [ ] `selectAbandonedDrafts(drafts: { recipeId: string; updatedAt: Date }[], now: Date): { weekPlus: string[]; monthPlus: string[] }` puts drafts with `now - updatedAt > 7 days` (strictly `> 7 * 24h`, boundary tested at exact 7 days vs +1 ms) in `weekPlus` (oldest first, `recipeId` tie-break) and those older than 30 days in `monthPlus`; returns IDs only with zero side effects and never deletes anything
- [ ] `isDueRatePrompt(entry: { createdAt: Date; score: number | null; rateSnoozedUntil: Date | null }, now: Date, delayMs = DEFAULT_RATE_DELAY_MS): boolean` returns `true` iff `score === null`, `now.getTime() - entry.createdAt.getTime() >= delayMs` (boundary tested at exact 3 hours vs 1 ms before), and `rateSnoozedUntil === null || rateSnoozedUntil.getTime() <= now.getTime()`
- [ ] `selectDueRatePrompt(entries, now, delayMs = DEFAULT_RATE_DELAY_MS)` returns at most ONE most recent due entry passing `isDueRatePrompt` (deterministic `id` ascending tie-break), or `null` when none are due

## Likely files
- src/domain/cooklog/reminders.ts
- src/domain/cooklog/reminders.test.ts

## Estimate
About 170 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
