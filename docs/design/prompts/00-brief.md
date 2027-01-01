# Shared brief (paste this first, before every component or page prompt)

You are designing and building UI for **Recipe Book**, a phone-first web app (installable PWA) where a home cook stores, reads while cooking, scales and prints her own recipes. Her main user is a Romanian-speaking home cook in a kitchen, often with floury hands, on a phone propped up, sometimes on a tablet or laptop. Notes and tips matter as much as the steps.

## Non-negotiable rules
1. **Tokens only.** Use the values in `docs/design/tokens.json`. Use Tailwind classes that map to token NAMES: `bg-paper`, `bg-surface`, `bg-sunken`, `text-ink`, `text-ink-muted`, `border-line`, `bg-accent`, `text-accent-ink`, `bg-accent-soft`, `bg-note`, `text-note-ink`, `bg-note-important`, `text-note-important-ink`, `text-danger`, `text-success`, `ring-focus-ring`. Never write a hex colour, a raw pixel colour or an arbitrary value such as `w-[137px]`. Spacing only from the 4 px scale (4, 8, 12, 16, 24, 32, 48, 64). Radius only sm 6, md 10, lg 16, full.
2. **Components:** use shadcn/ui primitives (Button, Input, Textarea, Label, Select, Checkbox, Switch, Tabs, Accordion, Popover, Tooltip, Sheet, Dialog) and `lucide-react` icons (20 px, stroke 1.75). Do not add other UI libraries. Only reuse components that exist in `docs/design/components.md`; if you need a new one, say so and describe it, do not invent it silently.
3. **Look and feel: a tidy notebook.** Warm paper background (`paper`), white cards (`surface`), one terracotta accent used only for the primary action and the active state. Serif (Source Serif 4) for the recipe title, section titles and page titles; Inter for everything else. Calm, generous white space, thin `line` borders, no gradients, no heavy shadows, no decorative illustration. Notes look like sticky notes (`note`, `note-important`). Tidy and grid-like, never cluttered.
4. **Phone first.** Design at 390 x 844 first, then 820 x 1180 (tablet), then 1440 x 900 (desktop). Breakpoints: tablet 768, desktop 1024. Touch targets at least 44 x 44. Body text 16 px minimum, step text 18/28.
5. **Both themes.** Every output works in light and dark using the token names, with no theme-specific hard-coding.
6. **Accessible.** Visible keyboard focus (`ring-focus-ring`), labels on every input, 4.5:1 contrast through tokens only, icons never the only carrier of meaning, `prefers-reduced-motion` respected, sensible landmarks and heading order.
7. **Content is real.** Use the fixtures in `docs/design/fixtures/` (`cozonac.json` for a full recipe, `pancakes.json` for a simple one, `home.json` for lists). Do not invent other sample content. Images are neutral grey placeholder blocks (`bg-sunken`) with a `lucide` Image icon, never stock photos.
8. **No logic beyond the prompt.** No data fetching, routing or global state in components. They take props and emit callbacks. Pages are composed only from registered components and wire them with local state to show the interactions described.
9. **Language of the UI is English.** Short, plain labels. Sentence case. No exclamation marks, no emoji, no marketing words.

## Note on design fixtures
The JSON files in `docs/design/fixtures/` are design-time sample payloads and mix two kinds of fields:
- **Canonical body fields** matching the `recipe-model` schema: numeric `amount` values, optional `note` objects `{text, important, doAhead}` (singular root `note` and optional notes on section, step and ingredient), client-generated step `id` fields, `categoryId` strings, ingredient groups `{name, ingredients}`, and section `uses` as instance ID strings.
- **Derived display-only mock fields** that are never stored in database `content` (for example `"category"` path label alongside `"categoryId"`, and `"cook"` summary derived from `cook_log` / `personal_notes`).
- **Short ID stand-ins:** fixture IDs (`"r-cozonac"`, `"i1"`, `"st1"`, `"s1"`) are readable mock stand-ins for runtime UUID strings produced by the `__brand` ID factories (see ADR 0002); JSON never contains `__brand`.
- `home.json` is a list/Home summary fixture representing derived display data (category counts, formatted totals, cook summaries, draft summaries and rediscover items), not a raw recipe `content` payload.

## Output contract
Return, for each requested item:
- `ComponentName.tsx` (TypeScript, one default export, a `Props` interface exported) using Tailwind classes and shadcn primitives only.
- `ComponentName.states.tsx`: a page that renders every state listed in the prompt in a labelled grid, in light and dark, at the phone width, and where specified also at desktop width.
- A short `NOTES.md` listing: props, events, any deviation from the prompt, and anything you were unsure about.
If you cannot produce code, produce an annotated frame set named exactly like the states in the prompt, with token names (not values) on every fill, text style and spacing.

## How the prompts are organised
`10-components-shared.md` (generic parts), `11-components-recipe.md` (recipe parts), `20-pages.md` (pages built only from those components), `interactions.md` (how parts talk to each other). Build components first, then pages.
