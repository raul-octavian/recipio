# Rediscover strip

Spec: ../specs/cook-log-and-reminders.md
Depends on: cook-log-and-reminders-06, organising-and-search-05, drafts-and-saving-01

## Outcome
Home renders a `RediscoverStrip` of up to three forgotten saved recipes with a friendly reason label and per-item 14-day Hide, gated behind the `cookLog` feature flag and never showing drafts.

## First test (write it red first)
With the `cookLog` feature flag on, `RediscoverStrip` shows at most three forgotten saved recipes (never drafts), Hide removes an item immediately and keeps it hidden for 14 days across reload using an injected clock, and with the flag off the strip is absent from Home.

## Acceptance criteria
- [ ] Migration `supabase/migrations/*_recipe_last_opened_at.sql` adds nullable `last_opened_at timestamptz` to `recipes` and defines `touch_recipe_opened(p_recipe_id uuid)` as `SECURITY INVOKER` under RLS updating ONLY `last_opened_at = now()` without touching `content`, `version`, or `search_text` (Vitest database test verifies `version` and `content` are byte-identical after touch); a small throttled client helper invokes it at most once per hour when the owner opens `/recipes/:id`
- [ ] `RediscoverStrip` (`src/app/home/RediscoverStrip.tsx`) is wired into Home `/` (`organising-and-search-05`) below the filter chips beside category contents per P2 in `docs/design/prompts/20-pages.md` and renders ONLY when the `cookLog` feature flag in `src/app/config/features.ts` is `true` (Vitest component tests run both flag off -> Home P2 unchanged and strip absent, and flag on -> rendered via the exported test override helper from `design-system-and-app-shell-07`)
- [ ] Queries the owner's saved `recipes` rows ONLY (never `recipe_drafts`) plus latest `cook_log.created_at` per recipe under RLS, and feeds plain inputs to `selectForgottenRecipes` from `src/domain/cooklog/reminders.ts` (`cook-log-and-reminders-06`) with an injectable `now` clock prop
- [ ] Renders up to three recipe cards showing the title, a quiet relative reason label computed purely (for example "Not cooked for a while" or "Not opened since ..."), and a "Hide" button; tapping a card navigates to `/recipes/:id`
- [ ] Per-item "Hide" snoozes that recipe from Rediscover for 14 days, persisted in `localStorage` namespaced per owner (`rediscover:snooze:<ownerId>`) via an injectable storage adapter; Vitest tests with fake storage confirm Hide removes the item immediately, stays hidden across reload within 14 days, and reappears after advancing the injected clock past 14 days
- [ ] When zero candidates exist (or all are snoozed), renders nothing with no empty placeholder box on Home, and never shows drafts

## Likely files
- supabase/migrations/*_recipe_last_opened_at.sql
- tests/db/touch_recipe_opened.test.ts
- src/app/home/RediscoverStrip.tsx
- src/app/home/RediscoverStrip.test.tsx

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
