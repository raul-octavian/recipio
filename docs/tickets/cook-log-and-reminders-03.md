# Offline queue for log entries

Spec: ../specs/cook-log-and-reminders.md
Depends on: cook-log-and-reminders-01

## Outcome
Cook entries logged while offline are stored per owner in an append-only local queue and synced idempotently once connectivity returns, as the explicit offline exception in `docs/specs/offline.md`.

## First test (write it red first)
An entry added offline survives a reload and is sent once when the connection returns, producing exactly one server row even if the first RPC response timed out after inserting.

## Acceptance criteria
- [ ] Pure TypeScript queue helpers live in `src/domain/cooklog/queue.ts` with zero React, Supabase, DOM or browser-storage imports: enqueue with dedupe by client `id`, FIFO ordering by `createdAt`, and a pure retry-backoff decision function with an injected clock (`now: Date`)
- [ ] Per-owner queue storage lives in `src/offline/cookQueue.ts` using `localStorage` namespaced by `owner_id` (`cooklog:queue:<ownerId>`) behind an injectable storage interface so Vitest tests use fake storage and queued items survive page reload
- [ ] Each queued item holds only its client-generated `id` (UUID), `recipeId`, ISO `createdAt` and `source` (`'manual'`) — never a note field and never another user's `owner_id`
- [ ] Flushing triggers on `window` `online` events and on mount/reconnect when online (no hard dependency on `offline-03`; may optionally read existing online status), sending each item FIFO through `add_cook_log` RPC using the exact same client UUID on every retry
- [ ] Idempotency and retry safety: a Vitest test simulates a first RPC call that inserts server-side but times out on response, then retries the same item and verifies exactly ONE server row exists because `ON CONFLICT (id) DO NOTHING`; network or 5xx failures keep items queued (never silently dropped) and clear an entry only after a confirmed server success or conflict-already-exists response
- [ ] Account isolation and auth handling: queue keys include `owner_id`, so switching from user A to user B keeps A's queued items local for A and never submits them under B's token; an expired auth session pauses queue flushing until the same user signs back in (never dropping queued entries); a permanent missing-recipe/RLS rejection removes only that invalid entry so valid entries still sync

## Likely files
- src/domain/cooklog/queue.ts
- src/domain/cooklog/queue.test.ts
- src/offline/cookQueue.ts
- src/offline/cookQueue.test.ts

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
