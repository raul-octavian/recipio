# Refresh when online and the offline badge

Spec: ../specs/offline.md
Depends on: offline-02

## Outcome
The app knows whether it can really reach the server, shows a calm offline badge in the top bar on phone and desktop, and refreshes the cached recipe list and visited recipes in the background as soon as the connection is back - never letting an out-of-order response regress the cache.

## First test (write it red first)
A cached recipe is updated when the server returns a newer version, and an out-of-order response carrying an older version is ignored, leaving the stored entry untouched.

## Acceptance criteria
- [ ] Connectivity combines `navigator.onLine` with a lightweight reachability probe against the backend (a small authenticated read or the existing health/session call), so the badge appears when the server cannot be reached even though the browser reports online. The probe is debounced (about 1 s) and runs only on `online` / `offline` events, on route focus, on window focus and when a refresh is attempted - there is NO aggressive polling interval.
- [ ] The pure logic lives in `src/domain/offline/connectivity.ts`: a reducer over `online | offline | checking`, and `mergeByVersion(cached, incoming)` which returns the incoming record only when its integer `version` is strictly greater, otherwise the cached one. Both are Vitest node tested with injected inputs, including the older-version case.
- [ ] `src/offline/status.ts` wires the browser events, the probe and the cache refresh together, exports `useOnlineStatus()` for components, and takes the fetch or client by injection so tests use a mock and never a real network.
- [ ] On returning online, a background refresh re-reads the saved recipe list and only the recipes already present in the offline cache, writes newer versions through `mergeByVersion`, and is abandoned if the app goes offline again mid-run. A failed refresh keeps the cached copy and shows no error to the user.
- [ ] The refresh never overwrites a cached recipe with an older server version, never writes drafts and never writes another user's rows (owner scoping from `offline-02`). A test asserts that an older-version response leaves the stored entry byte-for-byte unchanged.
- [ ] `OfflineBadge` renders in the shared top bar on phone and in the desktop header (the offline badge slot declared in `design-system-and-app-shell-07`) with calm plain text such as "Offline. Showing saved recipes." and no technical detail, status code or stack text.
- [ ] The badge appears as soon as the app is offline or the probe fails and disappears once the probe succeeds and the refresh has been started. It is announced politely (`role="status"`, `aria-live="polite"`) and never traps focus.
- [ ] The badge and banner follow the offline state in P10 of docs/design/prompts/20-pages.md (slim sunken bar under the header, "You are offline. Showing saved recipes.") and have a component test for appearing, disappearing and the accessible text.

## Likely files
- src/domain/offline/connectivity.ts
- src/domain/offline/connectivity.test.ts
- src/offline/status.ts
- src/offline/status.test.ts
- src/app/components/OfflineBadge.tsx
- src/app/components/OfflineBadge.test.tsx

## Estimate
About 180 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
