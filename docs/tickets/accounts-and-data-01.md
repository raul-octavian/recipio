# Email link sign-in and session

Spec: ../specs/accounts-and-data.md
Depends on: foundation-03, design-system-and-app-shell-07

## Outcome
A user signs in from an emailed one-time link with no password, stays signed in across app restarts, and signed-out visitors to a protected route are sent to `/sign-in` and returned to where they were afterwards.

## First test (write it red first)
In a Vitest component test with the mocked Supabase auth wrapper, an unauthenticated visit to a protected route redirects to `/sign-in`.

## Acceptance criteria
- [ ] The `/sign-in` route renders the email-link screen (one-time link / magic link through Supabase Auth) and matches the P1 sign-in page in `docs/design/prompts/20-pages.md`
- [ ] The Supabase auth client is reached through one small isolated wrapper module (`src/app/auth/authClient.ts`) so component tests can mock it instead of talking to the real client
- [ ] The session survives closing and reopening the app, and an auth state listener updates app state on sign-in, token refresh and sign-out
- [ ] Sign-out is available and clears the session
- [ ] Unauthenticated visits to protected routes redirect to `/sign-in` and, after a successful sign-in, return to the originally requested path
- [ ] A printed recipe QR deep link such as `/recipes/:id?from=print` keeps its full destination, including the `?from=print` query, across the sign-in redirect so the scan flow completes after login
- [ ] Development sign-in works against the local Supabase mail catcher; no real email delivery is required
- [ ] Vitest component tests cover the redirect, the return-to-destination behaviour, session restore and sign-out against the mocked wrapper

## Likely files
- src/app/auth/authClient.ts
- src/app/auth/SignInScreen.tsx
- src/app/auth/AuthGuard.tsx
- src/app/auth/auth.test.tsx

## Estimate
About 180 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
