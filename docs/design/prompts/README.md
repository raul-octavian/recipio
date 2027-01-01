# Design prompts: how to use them

Goal: different design agents given the same prompt produce results that look and behave alike, so we can pick and merge outputs without restyling.

## Order
1. Confirm `docs/design/tokens.json` (values are the single source of truth).
2. For each component prompt in `10-components-shared.md` and `11-components-recipe.md`: give the agent `00-brief.md` + `tokens.json` + the fixtures + that one component card. Collect `Component.tsx`, `Component.states.tsx`, `NOTES.md`.
3. Review each result with the checklist below. Fix by editing the prompt, not the output, if two agents disagree in the same way.
4. Register approved components in `docs/design/components.md` (status planned to done).
5. For each page prompt in `20-pages.md`: give the agent `00-brief.md` + `tokens.json` + fixtures + `interactions.md` + the approved component files + that page card. It must compose approved components only.
6. Review pages with the same checklist plus the page checks in the card.

One prompt per run. Do not combine cards: smaller prompts give more repeatable results.

## Note on design fixtures
The fixtures in `docs/design/fixtures/` (`cozonac.json`, `pancakes.json`, `home.json`) are design-time sample payloads, NOT raw database `content` payloads:
- **Canonical body fields** in recipe fixtures follow the `recipe-model` schema: numeric `amount` values, optional `note` objects `{text, important, doAhead}` (singular root `note`, plus optional `note` on section, step and ingredient), step `id` fields, `categoryId` strings, `ingredientGroups` (`{name, ingredients}`), and section `uses` as ingredient instance ID strings.
- **Derived display-only mock fields** are included for UI rendering convenience and are never stored in recipe `content` (for example `"category"` path label alongside `"categoryId"`, and `"cook"` summary derived from `cook_log` / `personal_notes`).
- **Short ID stand-ins:** fixture short IDs (`"r-cozonac"`, `"i1"`, `"st1"`, `"s1"`) are readable mock stand-ins for runtime UUID strings produced by the `__brand` ID factories (see ADR 0002); `__brand` never appears in JSON or URLs.
- **`home.json` is summary data:** it represents derived Home list display data (category counts, formatted totals, cook counts and scores, draft summaries, and rediscover items), not a raw recipe `content` document.

## Review checklist (any component or page)
- [ ] No hex colours, no arbitrary Tailwind values, spacing and radius on the scales.
- [ ] Uses only shadcn primitives, lucide icons and registered components.
- [ ] Every state in the card is rendered, in light and dark.
- [ ] Touch targets at least 44 px; visible focus; labels present.
- [ ] Serif only where the brief says; step text 18/28.
- [ ] Works at 390, 820 and 1440 wide without horizontal scroll.
- [ ] Fixture content only; no invented content or stock images.
- [ ] Props and events match the card; deviations listed in NOTES.md.
- [ ] Nothing in the output depends on data fetching, routing or global state.

## When two agents differ
Differences in layout details are fine if both pass the checklist. If they differ in something the checklist covers, or in a rule the card states, the card was not explicit enough: tighten the card and run again.
