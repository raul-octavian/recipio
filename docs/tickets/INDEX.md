# Ticket index (in build order)

> Status legend: unmarked = pending · 🚧 in progress · 🔍 in review (PR open) · ✅ merged to main · ⏸️ blocked (reason inline).
> **Progress:** 0/143 merged · 3 in review · 0 in progress · 92 blocked · 48 pending

Each ticket is one PR: target under 300 lines of handwritten runtime code, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests are written red-first with Vitest; exhaustive edge cases may land in an adjacent follow-up `test:` PR where listed here. Order follows dependencies: every `Depends on` slug appears strictly earlier.

## M0 Foundations

1. 🔍 [foundation-01](foundation-01.md): TypeScript app shell with Vitest and ESLint — [PR #1](https://github.com/raul-octavian/recipio/pull/1)
2. 🔍 [foundation-02](foundation-02.md): Husky hooks and CI — [PR #2](https://github.com/raul-octavian/recipio/pull/2)
3. ⏸️ [foundation-03](foundation-03.md): Local Supabase with a first RLS test in Vitest — (Blocked: Docker Desktop is not installed on this machine; local supabase start, db reset, gen types --local and local test:db require Docker (hosted dev DB is disallowed by spec). Install & start Docker Desktop, then resume foundation-03)

## M0b Delivery pipeline and error tracking

4. ⏸️ [observability-and-deployment-06](observability-and-deployment-06.md): Hosted Supabase staging project — (Blocked: needs Raul to create hosted Supabase project recipio-staging in EU Frankfurt, link CLI, push migrations and set Auth URLs per docs/runbook.md section 2 (manual dashboard + credentials))
5. ⏸️ [observability-and-deployment-07](observability-and-deployment-07.md): Deploy the app to staging on merge — (Blocked: needs Raul to create Cloudflare Workers static-assets staging project with SPA fallback and add CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID to GitHub Actions secrets per docs/runbook.md section 5, then merge to verify live staging deploy)
6. 🔍 [observability-and-deployment-01](observability-and-deployment-01.md): Sentry wrapper: init, no-op without a DSN, privacy scrubber (code complete; manual Sentry EU org/DSN/alert by Raul per runbook section 4 still needed) — [PR #4](https://github.com/raul-octavian/recipio/pull/4) (code complete; manual Sentry EU org/DSN/alert by Raul per runbook section 4 still needed)
7. [observability-and-deployment-03](observability-and-deployment-03.md): React error boundary with a friendly fallback
8. [observability-and-deployment-05](observability-and-deployment-05.md): Protect the free error quota
9. ⏸️ [observability-and-deployment-02](observability-and-deployment-02.md): Sentry in CI: source maps and release tagging — (Blocked: depends on observability-and-deployment-07 (blocked upstream))
10. ⏸️ [observability-and-deployment-08](observability-and-deployment-08.md): Migrations pipeline — (Blocked: depends on observability-and-deployment-06 (blocked upstream))
11. ⏸️ [observability-and-deployment-14](observability-and-deployment-14.md): Dependency updates and audit in CI — (Blocked: depends on foundation-03 (blocked upstream))

## M0c Design system and app shell

12. [design-system-and-app-shell-01](design-system-and-app-shell-01.md): Mock-ups for the key screens and look-and-feel decision
13. [design-system-and-app-shell-02](design-system-and-app-shell-02.md): Design tokens and Tailwind theme, light and dark
14. [design-system-and-app-shell-06](design-system-and-app-shell-06.md): Storybook and the component registry check
15. [design-system-and-app-shell-03](design-system-and-app-shell-03.md): shadcn/ui setup and primitives: Button, Input, Textarea, Label
16. [design-system-and-app-shell-16](design-system-and-app-shell-16.md): Form primitives: Select, Checkbox and Switch
17. [design-system-and-app-shell-04](design-system-and-app-shell-04.md): EditSheet and ConfirmDialog
18. [design-system-and-app-shell-05](design-system-and-app-shell-05.md): Feedback components: Toast with Undo, StatusBadge, EmptyState, Chip
19. [design-system-and-app-shell-07](design-system-and-app-shell-07.md): App shell: routes and AppNav
20. [design-system-and-app-shell-08](design-system-and-app-shell-08.md): Page layout components

## M1 Domain logic (pure, test first)

21. [recipe-model-01](recipe-model-01.md): Core recipe schema with draft and saved strictness
22. [recipe-model-02](recipe-model-02.md): Schema: notes, images, timings, oven, origin, language, references
23. [recipe-model-05](recipe-model-05.md): test: exhaustive recipe body schema, notes and uses edge cases
24. [recipe-model-03](recipe-model-03.md): Derived values: total time, before-you-start, search text
25. [ingredient-catalog-02](ingredient-catalog-02.md): Name normalisation and matching (domain)
26. [units-scaling-01](units-scaling-01.md): Units and exact conversions
27. [units-scaling-02](units-scaling-02.md): Scaling engine
28. [units-scaling-03](units-scaling-03.md): Approximate conversion from a supplied density
29. [units-scaling-07](units-scaling-07.md): test: exhaustive unit conversion, formatting and scaling edge cases
30. [recipe-model-04](recipe-model-04.md): Typed recipe body: Zod type over the generated Json

## M2 Data and sign-in

31. ⏸️ [accounts-and-data-01](accounts-and-data-01.md): Email link sign-in and session — (Blocked: depends on foundation-03 (blocked upstream))
32. ⏸️ [accounts-and-data-02](accounts-and-data-02.md): Profile: plan flag, recipe language, print defaults — (Blocked: depends on foundation-03 (blocked upstream))
33. ⏸️ [drafts-and-saving-01](drafts-and-saving-01.md): Tables: recipes and recipe_drafts with RLS — (Blocked: depends on foundation-03 (blocked upstream))
34. ⏸️ [drafts-and-saving-02](drafts-and-saving-02.md): Database rules: required fields on saved recipes and valid draft bodies — (Blocked: depends on foundation-03 (blocked upstream))
35. ⏸️ [drafts-and-saving-03](drafts-and-saving-03.md): save_draft for a new recipe (the draft ID becomes the recipe ID) — (Blocked: depends on foundation-03 (blocked upstream))
36. ⏸️ [drafts-and-saving-04](drafts-and-saving-04.md): save_draft for an existing recipe, with the unused-image list — (Blocked: depends on foundation-03 (blocked upstream))
37. ⏸️ [drafts-and-saving-05](drafts-and-saving-05.md): discard_draft — (Blocked: depends on foundation-03 (blocked upstream))
38. ⏸️ [drafts-and-saving-09](drafts-and-saving-09.md): Version check on recipe and draft updates — (Blocked: depends on foundation-03 (blocked upstream))
39. ⏸️ [ingredient-catalog-01](ingredient-catalog-01.md): Table: ingredients, owner-scoped, with RLS — (Blocked: depends on foundation-03 (blocked upstream))
40. ⏸️ [ingredient-catalog-05](ingredient-catalog-05.md): Save-time integrity check for ingredient IDs — (Blocked: depends on foundation-03 (blocked upstream))
41. ⏸️ [drafts-and-saving-11](drafts-and-saving-11.md): test: exhaustive save_draft, discard_draft and CAS rollback edge cases — (Blocked: depends on foundation-03 (blocked upstream))

## M3 POC core: view, editor, drafts, images, scaling

42. [design-system-and-app-shell-09](design-system-and-app-shell-09.md): Quick-add ingredient parser (domain)
43. [design-system-and-app-shell-10](design-system-and-app-shell-10.md): AmountUnitInput component
44. ⏸️ [ingredient-catalog-03](ingredient-catalog-03.md): Ingredient loader, in-memory index and device cache — (Blocked: depends on foundation-03 (blocked upstream))
45. ⏸️ [ingredient-catalog-04](ingredient-catalog-04.md): IngredientPicker with inline create and QuickAdd auto-link wiring — (Blocked: depends on foundation-03 (blocked upstream))
46. ⏸️ [ingredient-catalog-07](ingredient-catalog-07.md): Density on the ingredient and approximate conversion — (Blocked: depends on foundation-03 (blocked upstream))
47. [design-system-and-app-shell-11](design-system-and-app-shell-11.md): Recipe building blocks: ingredient, note and group components
48. [design-system-and-app-shell-17](design-system-and-app-shell-17.md): Timing and oven components: TimingChip and OvenBadge
49. [design-system-and-app-shell-12](design-system-and-app-shell-12.md): SortableList (dnd-kit) with keyboard and menu fallback
50. [design-system-and-app-shell-13](design-system-and-app-shell-13.md): Action registry (domain)
51. [design-system-and-app-shell-14](design-system-and-app-shell-14.md): ActionMenu: row menu, context menu and header actions
52. [design-system-and-app-shell-15](design-system-and-app-shell-15.md): CommandPalette
53. [recipe-editor-and-view-01](recipe-editor-and-view-01.md): View: header and ingredients by group
54. [recipe-editor-and-view-02](recipe-editor-and-view-02.md): View: sections, steps, notes and before-you-start
55. ⏸️ [drafts-and-saving-06](drafts-and-saving-06.md): Draft banner, Save recipe and Discard on the same screen — (Blocked: depends on foundation-03 (blocked upstream))
56. ⏸️ [recipe-editor-and-view-03](recipe-editor-and-view-03.md): Editor: header, timings and oven — (Blocked: depends on foundation-03 (blocked upstream))
57. ⏸️ [recipe-editor-and-view-04](recipe-editor-and-view-04.md): Editor: ingredient groups and rows — (Blocked: depends on foundation-03 (blocked upstream))
58. ⏸️ [recipe-editor-and-view-05](recipe-editor-and-view-05.md): Editor: sections and steps — (Blocked: depends on foundation-03 (blocked upstream))
59. [recipe-editor-and-view-06](recipe-editor-and-view-06.md): Editor: notes
60. ⏸️ [recipe-editor-and-view-10](recipe-editor-and-view-10.md): Ingredient picker integration, row actions and ingredient EditSheet — (Blocked: depends on foundation-03 (blocked upstream))
61. ⏸️ [recipe-editor-and-view-07](recipe-editor-and-view-07.md): Pop-up editing of one section or ingredient — (Blocked: depends on foundation-03 (blocked upstream))
62. ⏸️ [drafts-and-saving-07](drafts-and-saving-07.md): Leave warning and local recovery backup — (Blocked: depends on foundation-03 (blocked upstream))
63. ⏸️ [recipe-editor-and-view-08](recipe-editor-and-view-08.md): Blank recipe scaffold with inline actions and a what-is-missing status — (Blocked: depends on foundation-03 (blocked upstream))
64. ⏸️ [drafts-and-saving-10](drafts-and-saving-10.md): Autosave draft — (Blocked: depends on foundation-03 (blocked upstream))
65. ⏸️ [recipe-editor-and-view-09](recipe-editor-and-view-09.md): Reorder ingredients, groups, sections and steps — (Blocked: depends on foundation-03 (blocked upstream))
66. [units-scaling-05](units-scaling-05.md): Portions control in the recipe view
67. ⏸️ [units-scaling-06](units-scaling-06.md): Unit switch and the original-amount field — (Blocked: depends on foundation-03 (blocked upstream))
68. [images-01](images-01.md): Shrink to the size budget
69. ⏸️ [images-02](images-02.md): Upload to a private bucket — (Blocked: depends on foundation-03 (blocked upstream))
70. ⏸️ [images-03](images-03.md): Images in the view: roles and placement — (Blocked: depends on foundation-03 (blocked upstream))
71. ⏸️ [images-04](images-04.md): Image controls in the editor: role, placement, print flag — (Blocked: depends on foundation-03 (blocked upstream))
72. ⏸️ [images-05](images-05.md): Clean up unused files after Save and Discard — (Blocked: depends on foundation-03 (blocked upstream))

## M4 POC complete: organise, print, offline, data

73. ⏸️ [organising-and-search-01](organising-and-search-01.md): Categories table and English defaults at sign-up — (Blocked: depends on foundation-03 (blocked upstream))
74. ⏸️ [organising-and-search-02](organising-and-search-02.md): Category management UI — (Blocked: depends on foundation-03 (blocked upstream))
75. ⏸️ [organising-and-search-08](organising-and-search-08.md): Assign recipe category and block deleting categories in use — (Blocked: depends on foundation-03 (blocked upstream))
76. [organising-and-search-03](organising-and-search-03.md): Tag normalization and suggestions (domain)
77. ⏸️ [organising-and-search-04](organising-and-search-04.md): Tags UI: add, suggest, assign — (Blocked: depends on foundation-03 (blocked upstream))
78. ⏸️ [organising-and-search-05](organising-and-search-05.md): Home: table of contents by category — (Blocked: depends on foundation-03 (blocked upstream))
79. ⏸️ [drafts-and-saving-08](drafts-and-saving-08.md): Drafts filter on the home list — (Blocked: depends on foundation-03 (blocked upstream))
80. ⏸️ [ingredient-catalog-06](ingredient-catalog-06.md): Search recipes by ingredient ID — (Blocked: depends on foundation-03 (blocked upstream))
81. ⏸️ [organising-and-search-06](organising-and-search-06.md): Search by title, ingredient, tag and note — (Blocked: depends on foundation-03 (blocked upstream))
82. ⏸️ [organising-and-search-09](organising-and-search-09.md): Organise Tags tab: list with counts, rename and remove across recipes — (Blocked: depends on foundation-03 (blocked upstream))
83. ⏸️ [organising-and-search-07](organising-and-search-07.md): Tag filters — (Blocked: depends on foundation-03 (blocked upstream))
84. [printing-01](printing-01.md): Print layout: one layout, images on or off
85. [printing-02](printing-02.md): QR codes on the printout
86. ⏸️ [printing-03](printing-03.md): Multiples table builder (domain) — (Blocked: depends on foundation-03 (blocked upstream))
87. ⏸️ [printing-04](printing-04.md): Multiples table in the layout and print defaults — (Blocked: depends on foundation-03 (blocked upstream))
88. [printing-05](printing-05.md): Notes grid
89. ⏸️ [printing-06](printing-06.md): Fit to page and second page — (Blocked: depends on foundation-03 (blocked upstream))
90. [offline-01](offline-01.md): PWA manifest and service worker shell
91. [offline-02](offline-02.md): Cache visited recipes and the recipe list
92. [offline-03](offline-03.md): Refresh when online and the offline badge
93. ⏸️ [offline-04](offline-04.md): Not-available message and editing disabled offline — (Blocked: depends on foundation-03 (blocked upstream))
94. ⏸️ [accounts-and-data-03](accounts-and-data-03.md): Passkey sign-in (experimental) — (Blocked: depends on foundation-03 (blocked upstream))
95. ⏸️ [accounts-and-data-04](accounts-and-data-04.md): Export recipes and account data as JSON — (Blocked: depends on foundation-03 (blocked upstream))
96. ⏸️ [accounts-and-data-05](accounts-and-data-05.md): Export image files — (Blocked: depends on foundation-03 (blocked upstream))
97. ⏸️ [accounts-and-data-06](accounts-and-data-06.md): Delete account and all data — (Blocked: depends on foundation-03 (blocked upstream))
98. ⏸️ [accounts-and-data-07](accounts-and-data-07.md): Settings screen shell and P9 section composition — (Blocked: depends on foundation-03 (blocked upstream))
99. ⏸️ [ingredient-catalog-09](ingredient-catalog-09.md): My ingredients screen — (Blocked: depends on foundation-03 (blocked upstream))

## M4b Go live: production, backups, health

100. ⏸️ [observability-and-deployment-09](observability-and-deployment-09.md): Production environment with manual approval — (Blocked: depends on observability-and-deployment-07 (blocked upstream))
101. ⏸️ [observability-and-deployment-11](observability-and-deployment-11.md): Nightly production backup — (Blocked: depends on observability-and-deployment-07 (blocked upstream))
102. ⏸️ [observability-and-deployment-12](observability-and-deployment-12.md): Health and keep-alive job — (Blocked: depends on observability-and-deployment-07 (blocked upstream))
103. ⏸️ [observability-and-deployment-13](observability-and-deployment-13.md): Restore drill — (Blocked: depends on observability-and-deployment-07 (blocked upstream))

## M5 Early release: imports and AI

104. [ai-help-08](ai-help-08.md): AI provider and model spike and recorded decision
105. ⏸️ [ai-help-01](ai-help-01.md): AI action counter: table and function — (Blocked: depends on foundation-03 (blocked upstream))
106. ⏸️ [ai-help-02](ai-help-02.md): AI action counter: visible in settings — (Blocked: depends on foundation-03 (blocked upstream))
107. [imports-and-origin-01](imports-and-origin-01.md): Import module contract and shared contract tests
108. ⏸️ [imports-and-origin-02](imports-and-origin-02.md): Origin record saved with the recipe — (Blocked: depends on foundation-03 (blocked upstream))
109. ⏸️ [imports-and-origin-03](imports-and-origin-03.md): Manual module as the first implementation — (Blocked: depends on foundation-03 (blocked upstream))
110. ⏸️ [imports-and-origin-04](imports-and-origin-04.md): Source viewer — (Blocked: depends on foundation-03 (blocked upstream))
111. ⏸️ [imports-and-origin-12](imports-and-origin-12.md): Import review mode on the recipe page — (Blocked: depends on foundation-03 (blocked upstream))
112. [observability-and-deployment-04](observability-and-deployment-04.md): Edge Function error wrapper
113. [imports-and-origin-05](imports-and-origin-05.md): Paste text: model output schema and mapping (domain)
114. ⏸️ [ai-help-07](ai-help-07.md): Translation on import — (Blocked: depends on foundation-03 (blocked upstream))
115. ⏸️ [imports-and-origin-06](imports-and-origin-06.md): Paste text import Edge Function — (Blocked: depends on foundation-03 (blocked upstream))
116. ⏸️ [imports-and-origin-13](imports-and-origin-13.md): Paste text import screen and draft handoff — (Blocked: depends on foundation-03 (blocked upstream))
117. ⏸️ [ingredient-catalog-08](ingredient-catalog-08.md): Create unknown ingredients at import review — (Blocked: depends on foundation-03 (blocked upstream))
118. ⏸️ [imports-and-origin-07](imports-and-origin-07.md): Link: read embedded recipe data (domain, fixtures) — (Blocked: depends on foundation-03 (blocked upstream))
119. ⏸️ [imports-and-origin-08](imports-and-origin-08.md): Link import: fetch page, read embedded data and link entry UI — (Blocked: depends on foundation-03 (blocked upstream))
120. ⏸️ [imports-and-origin-09](imports-and-origin-09.md): Link: AI fallback from page text — (Blocked: depends on foundation-03 (blocked upstream))
121. ⏸️ [imports-and-origin-10](imports-and-origin-10.md): Print-to-PDF experiment — (Blocked: depends on foundation-03 (blocked upstream))
122. ⏸️ [imports-and-origin-11](imports-and-origin-11.md): Photo import: store original and read it (Edge Function) — (Blocked: depends on foundation-03 (blocked upstream))
123. ⏸️ [imports-and-origin-14](imports-and-origin-14.md): Photo import capture and upload screen — (Blocked: depends on foundation-03 (blocked upstream))
124. [ai-help-03](ai-help-03.md): Change list schema and apply logic (domain)
125. ⏸️ [ai-help-04](ai-help-04.md): Update by instruction: Edge Function with scope rules — (Blocked: depends on foundation-03 (blocked upstream))
126. [ai-help-05](ai-help-05.md): Update by instruction: dialog and change review list
127. ⏸️ [ai-help-06](ai-help-06.md): Update by instruction: clarifying question — (Blocked: depends on foundation-03 (blocked upstream))
128. ⏸️ [ai-help-09](ai-help-09.md): Accept AI change list into the working draft — (Blocked: depends on foundation-03 (blocked upstream))
129. ⏸️ [observability-and-deployment-10](observability-and-deployment-10.md): Deploy Edge Functions in the pipeline — (Blocked: depends on observability-and-deployment-07 (blocked upstream))

## M6 Cook log and reminders

130. ⏸️ [cook-log-and-reminders-01](cook-log-and-reminders-01.md): cook_log table, RLS, logging and rating functions — (Blocked: depends on foundation-03 (blocked upstream))
131. ⏸️ [cook-log-and-reminders-10](cook-log-and-reminders-10.md): Personal notes: table, RLS and add/mark-seen functions — (Blocked: depends on foundation-03 (blocked upstream))
132. ⏸️ [cook-log-and-reminders-03](cook-log-and-reminders-03.md): Offline queue for log entries — (Blocked: depends on foundation-03 (blocked upstream))
133. [cook-log-and-reminders-06](cook-log-and-reminders-06.md): Reminder selection logic (domain, injected clock)
134. ⏸️ [cook-log-and-reminders-02](cook-log-and-reminders-02.md): I cooked this button with undo and post-cook actions — (Blocked: depends on foundation-03 (blocked upstream))
135. ⏸️ [cook-log-and-reminders-04](cook-log-and-reminders-04.md): Close prompt after half the prep time — (Blocked: depends on foundation-03 (blocked upstream))
136. ⏸️ [cook-log-and-reminders-05](cook-log-and-reminders-05.md): QR scan logs a cook with daily dedupe and undo — (Blocked: depends on foundation-03 (blocked upstream))
137. ⏸️ [cook-log-and-reminders-07](cook-log-and-reminders-07.md): Rediscover strip — (Blocked: depends on foundation-03 (blocked upstream))
138. ⏸️ [cook-log-and-reminders-08](cook-log-and-reminders-08.md): Finish-these card — (Blocked: depends on foundation-03 (blocked upstream))
139. ⏸️ [cook-log-and-reminders-09](cook-log-and-reminders-09.md): Rate-later prompt on the recipe page — (Blocked: depends on foundation-03 (blocked upstream))
140. ⏸️ [cook-log-and-reminders-14](cook-log-and-reminders-14.md): Rate-later prompt card on Home and snooze persistence — (Blocked: depends on foundation-03 (blocked upstream))
141. ⏸️ [cook-log-and-reminders-11](cook-log-and-reminders-11.md): My notes on the recipe page — (Blocked: depends on foundation-03 (blocked upstream))
142. ⏸️ [cook-log-and-reminders-12](cook-log-and-reminders-12.md): New notes since the last cook: card and list indicator — (Blocked: depends on foundation-03 (blocked upstream))
143. ⏸️ [cook-log-and-reminders-13](cook-log-and-reminders-13.md): Cook history with editable score and linked review notes — (Blocked: depends on foundation-03 (blocked upstream))
