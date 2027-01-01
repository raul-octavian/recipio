# Cook log and reminders

## Problem
Recipes get saved and then forgotten, and imports get left in Drafts. To remind her usefully the app must know what she cooked, and it must tell "forgotten" from "abandoned". In scope: the cook log, the "I cooked this" button, QR scan logging, score, personal notes / review notes, two in-app reminders. Out of scope: push notifications, meal planning, a ranking by score.

## Discovery
- Files: `src/domain/cooklog/` (due-prompt selection, snooze logic), `src/domain/reminders/` (threshold selection with an injected clock), `src/app/cooklog/` (button, QR handling, rate prompt, cook history), `src/app/home/` (RediscoverStrip, FinishTheseCard, Home rate-prompt card), `src/app/recipe/` (MyNotes, NewNotesCard), migrations for `cook_log` and `personal_notes`.
- Flows: tap "I cooked this" or scan the printed QR (`/recipes/:id?from=print`); optionally add a score and, separately, a personal note; Home shows a Rediscover strip and a Finish-these card; a few hours later a rate prompt appears on the recipe page and on Home.
- Views: recipe bottom button, Toast with Undo, rate prompt card, "My notes" section, "Since you last cooked" card, Home strip and card.
- Data: `cook_log` `(id, owner_id, recipe_id, created_at/cooked_at, score 1..5 nullable)` — **no `note` column** — and `personal_notes` `(id, owner_id, recipe_id, cook_id nullable, text, created_at, seen_at)`. Both are separate from the recipe.

## Decisions
- **Placement is decided and the build milestone is M6 (after M5).** Home shows the Rediscover strip and the Finish-these card on P2, the recipe page shows CookedButton, RatePrompt and MyNotes on P3, and printouts include the recipe QR. Every M6 widget is gated behind the **`cookLog` feature flag** (`src/app/config/features.ts`), which is `false` until M6, so the M3/M4 screens match P2/P3 without them.
- **Cook log and review notes split:** `cook_log` = `(id, owner_id, recipe_id, created_at/cooked_at, score 1..5 nullable)` with **no note column**. Rows are append-only as events, except that the owner may set or change `score` later (through `rate_cook_log(p_id uuid, p_score integer)` — a `SECURITY DEFINER` SQL function with hardened `SET search_path = ''` that explicitly checks `auth.uid() = owner_id` (direct table UPDATE is revoked from browser roles)); there is no delete except account deletion and the undo path. `owner_id` RLS and `on delete cascade` on both the owner and the `recipe_id` foreign key to `recipes` are part of the `cook_log` migration.
- **`personal_notes`** is the single SQL table for post-cook text notes/reviews: `(id, owner_id, recipe_id → recipes.id on delete cascade, cook_id nullable → cook_log.id on delete set null, text, created_at, seen_at nullable)`, RLS owner-only. It is used by the collapsible "My notes" section, the "Since you last cooked" card plus list indicator ("Got it" sets `seen_at`), the "Add a note" action after cooking, and the optional note in the rate prompt (which writes `personal_notes` with the `cook_id` of that cook, while the score goes to `cook_log.score`). Personal notes are outside the recipe body, never printed, and never part of drafts or version history.
- The cook log is a separate append-only list, not part of the recipe. Because entries are only added (score excepted), they can be saved offline and synced later with no conflicts; the offline queue is append-only and deduped by recipe + local date.
- A persistent "I cooked this" button sits at the bottom of every recipe. Closing a recipe that was open for at least half the prep time also asks "did you prepare it?" (a bonus, since time open is unreliable).
- Scanning the printed QR records a cook straight away. The recipe QR URL is **`/recipes/:id?from=print`**, a private owner-only recipe behind sign-in. An **owner** opening that URL while signed in **auto-logs one cook per recipe per day** and the recipe page shows the existing **Toast with Undo** (no separate confirmation banner). An unauthenticated or non-owner session opening `?from=print` never creates a `cook_log` row for the recipe owner and cannot view the private recipe. Safeguards: one automatic entry per recipe per day, an undo message, and — for the offline cook queue — the daily dedupe also checks queued entries, so a double scan offline cannot double-log once synced.
- No stars right after cooking: taste cannot be judged yet. After logging, she sees "Add a note" and "Rate later".
- Rate prompt: a few hours later (default 3 h, in the app only) the recipe page and Home show "How did it turn out?" with 1 to 5 stars and an optional note; "Not yet" snoozes it. A score goes to `cook_log.score`, the optional note to `personal_notes`. Snooze state persists across surfaces. A score or note can also be added or edited later from the cook history, and the average appears once scores exist.
- **Snooze ownership:** the `rate_snoozed_until` column on `cook_log` is created in `cook-log-and-reminders-01` and is written ONLY via the `snooze_cook_rating(p_id uuid, p_until timestamptz)` SQL function from `cook-log-and-reminders-09` (owner-checked `SECURITY DEFINER` updating only `rate_snoozed_until`). There is no separate localStorage snooze store for rate prompts — Home (`cook-log-and-reminders-14`) and the recipe page (`cook-log-and-reminders-09`) read and write this single column/RPC.
- Forgotten: a "Rediscover" strip with three recipes at a time that she has not opened in a long time or never cooked, with dismiss and snooze. Suggested thresholds (not final): 90 days not opened, 30 days saved and never cooked. Rediscover never shows drafts.
- Abandoned: a "Finish these" card for drafts waiting more than a week (suggested). Nothing is deleted automatically; after about a month it only asks whether to discard.
- All in-app. No push notifications for now.
- **M6 tables and account data:** `cook_log` rows are included in the account JSON export and cascade on account delete; `personal_notes` gets the same treatment. Both extend the explicit per-user table registry introduced by `accounts-and-data-04`.
- **Printouts:** enabling the `cookLog` feature flag makes printouts include the recipe QR (the QR rendering component itself is built in M4 by `printing-02`, but it only renders when the flag is true).

## Acceptance criteria
- [ ] Tapping the button adds a dated entry; the entry survives being made offline and syncs later with no duplicates on retry.
- [ ] A QR scan at `/recipes/:id?from=print` by the signed-in owner adds one entry per recipe per day and shows Toast with Undo; a second scan the same day adds none; undo removes the entry.
- [ ] An unauthenticated or non-owner session opening `?from=print` never creates a `cook_log` row for the recipe owner and cannot view the private recipe.
- [ ] The recipe shows its cook count and average score.
- [ ] Rediscover never shows drafts and respects dismiss and snooze.
- [ ] A draft waiting past the threshold shows in Finish-these; discarding needs confirmation.
- [ ] No draft or its photos are ever deleted without a user action.
- [ ] `cook_log` has no note column; a text note written after cooking lands in `personal_notes` with the `cook_id` of that entry, and never appears in the print layout.
- [ ] The rate prompt writes the score to `cook_log.score` and the optional note to `personal_notes`; "Not yet" snoozes it and the snooze persists on Home and on the recipe page.
- [ ] Enabling the `cookLog` feature flag makes printouts include the recipe QR.
- [ ] `cook_log` and `personal_notes` rows are included in the account export and are removed by account deletion.

## Test plan
Vitest domain tests for the daily dedupe (including queued offline entries), threshold selection and snooze with an injected clock; Vitest database tests against local Supabase for RLS on `cook_log` and `personal_notes` (including `personal_notes` owner insert, text UPDATE and delete policies from `cook-log-and-reminders-10` used by Cook History and My Notes), the cascade rules and the `rate_cook_log` function (required in CI from `foundation-03`); component tests for the button, the rate prompt, MyNotes and the cards. Not tested: the close-prompt timing beyond one component test.

## Risks and open questions
- **Closed:** where it lands — placement is decided (Home Rediscover + Finish-these, recipe CookedButton / RatePrompt / MyNotes, print recipe QR when `cookLog` is enabled) and the build milestone is M6, after M5, gated by the `cookLog` feature flag.
- Time-open tracking is unreliable on phones; the button is the primary route.
- QR opens the recipe for the owner only; someone else's scan must not log anything — enforced by sign-in plus ownership, not by obscurity.
- Append-only versus editable score: reconciled — cook log rows are append-only events except `score`, which the owner may set or change; text notes live in `personal_notes`, so the event body stays immutable.

## Size and slicing
14 tickets. Each is one PR targeting under 300 lines of handwritten runtime code and never over 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded); smoke tests written red-first with Vitest, with exhaustive edge cases in adjacent follow-up test tickets where listed.

- cook-log-and-reminders-01: cook_log table, RLS, logging and rating functions
- cook-log-and-reminders-10: Personal notes: table, RLS and add/mark-seen functions
- cook-log-and-reminders-03: Offline queue for log entries
- cook-log-and-reminders-06: Reminder selection logic (domain, injected clock)
- cook-log-and-reminders-02: I cooked this button with undo and post-cook actions
- cook-log-and-reminders-04: Close prompt after half the prep time
- cook-log-and-reminders-05: QR scan logs a cook with daily dedupe and undo
- cook-log-and-reminders-07: Rediscover strip
- cook-log-and-reminders-08: Finish-these card
- cook-log-and-reminders-09: Rate-later prompt on the recipe page
- cook-log-and-reminders-14: Rate-later prompt card on Home and snooze persistence
- cook-log-and-reminders-11: My notes on the recipe page
- cook-log-and-reminders-12: New notes since the last cook: card and list indicator
- cook-log-and-reminders-13: Cook history with editable score and linked review notes
