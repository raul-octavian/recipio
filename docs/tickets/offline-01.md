# PWA manifest and service worker shell

Spec: ../specs/offline.md
Depends on: design-system-and-app-shell-07

## Outcome
The app installs to the home screen and its shell loads with no connection. The worker is our own hand-written service worker, built with the Vite PWA plugin's injectManifest strategy, so we control every cache rule in this and the following offline tickets.

## First test (write it red first)
The registration helper registers the worker when service workers are supported, and does nothing - without throwing - when they are not.

## Acceptance criteria
- [ ] Chosen approach, stated explicitly: `vite-plugin-pwa` with the **injectManifest** strategy and a custom service worker in `src/offline/sw.ts` (not generateSW), so the caching rules of `offline-02` and `offline-03` are written and owned by us rather than generated.
- [ ] `vite.config.ts` carries the manifest - name "Recipio", short_name "Recipio", `display: 'standalone'`, `start_url: '/'`, theme colour and background colour taken from the design tokens, and 192 px and 512 px icons - plus `registerType: 'prompt'`. The manifest is emitted at `/manifest.webmanifest` and linked from `index.html`.
- [ ] The worker precaches the built app shell (HTML, JS and CSS from the build manifest injected at build time) and serves the SPA fallback: a navigation request to a deep app route such as `/recipes/:id` while offline is answered with the precached `index.html`, so reloading a cached recipe offline renders the app shell instead of a browser error.
- [ ] The worker caches ONLY the app shell and same-origin static assets. Supabase traffic never enters a runtime cache: a pure `shouldBypassCache(url, method)` route matcher in `src/offline/swRoutes.ts` returns true for any request to the Supabase host (from the existing env module) and for any non-GET request, and those requests go straight to the network.
- [ ] Privacy: no API response body, no auth token response and no storage object response is ever written to a service-worker cache, so another user's private data cannot end up on this device. A Vitest test asserts the matcher's decision for representative URLs: auth token endpoint, REST endpoint, Storage endpoint, a built asset and a navigation request.
- [ ] Sign-out clears the offline caches: an exported `clearOfflineCaches()` deletes the named app caches that could hold per-user data and is called from the sign-out path, so a second account on the same device starts clean (the recipe data cache itself is namespaced and cleared by `offline-02`, which consumes this hook).
- [ ] Update flow: when a new worker is waiting, a calm prompt offers "Reload"; `skipWaiting` is called only on that explicit action, so an old version is never stranded and never swapped under her mid-recipe.
- [ ] `src/offline/register.ts` registers after load only in a production build and only when `navigator.serviceWorker` exists; it no-ops otherwise and never throws.
- [ ] Tests: Vitest unit tests on the manifest config object and on the pure route-matcher functions (supported and unsupported registration, cache bypass decisions, navigation fallback decision). The built manifest output and an installed-app check on a real phone are verified by hand and noted in the PR description.

## Likely files
- vite.config.ts
- src/offline/sw.ts
- src/offline/swRoutes.ts
- src/offline/swRoutes.test.ts
- src/offline/register.ts
- src/offline/register.test.ts
- public/icon-192.png
- public/icon-512.png

## Estimate
About 180 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
