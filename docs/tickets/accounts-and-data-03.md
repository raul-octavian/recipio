# Passkey sign-in (experimental)

Spec: ../specs/accounts-and-data.md
Depends on: accounts-and-data-01, design-system-and-app-shell-04

## Outcome
A signed-in user can register a passkey and sign in with it on a supported device, behind an explicit experimental opt-in, while the email link remains the primary and fallback way in. This API is experimental and may change, so the client version is pinned.

## First test (write it red first)
In a Vitest test with a mocked WebAuthn and Supabase wrapper, an unsupported environment returns a clear, user-facing error instead of throwing.

## Acceptance criteria
- [ ] Supabase's experimental passkey support is enabled through the client's explicit opt-in option, and the exact pinned client version is recorded in `package.json` and named in the PR description
- [ ] An experimental feature constant or build environment flag gates the whole passkey UI; where the build environment does not support it, the passkey controls are simply not offered and no error is thrown
- [ ] `src/app/settings/Passkeys.tsx` exports a `PasskeysPanel` component that registers a passkey while signed in, lists registered passkeys, and revokes one when the client API supports it
- [ ] `/sign-in` offers a "Sign in with a passkey" button alongside the email-link form; the email link stays the primary fallback and keeps working whenever passkeys are unavailable
- [ ] Clear error messages cover an unsupported browser, a cancelled prompt and a relying-party domain mismatch (localhost in development, the real domain once deployed)
- [ ] Integration contract: `PasskeysPanel` is exported and composed by the "Sign-in" group of `/settings` built in `accounts-and-data-07` (that shell simply renders the exported component, so this ticket takes no dependency on it)
- [ ] Passkey rows match the Settings P9 card in `docs/design/prompts/20-pages.md`, and revoking a passkey uses `ConfirmDialog` from `design-system-and-app-shell-04`
- [ ] A manual registration and sign-in check on the owner's phone is recorded in the PR, or the PR records exactly why it cannot work there

## Likely files
- src/app/auth/passkeys.ts
- src/app/auth/passkeys.test.ts
- src/app/settings/Passkeys.tsx
- src/app/settings/Passkeys.test.tsx
- package.json

## Estimate
About 200 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
