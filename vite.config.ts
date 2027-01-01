import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// SPA only: no server rendering. The service worker arrives in a later ticket.
// `SENTRY_DSN` is the one non-`VITE_` variable the browser needs. Never widen this to `SENTRY_`:
// that would put `SENTRY_AUTH_TOKEN` and the other CI-only Sentry secrets in the browser bundle.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  envPrefix: ['VITE_', 'SENTRY_DSN'],
})
