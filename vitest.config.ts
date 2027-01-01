import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  // Same exposure as vite.config.ts: only the DSN reaches import.meta.env, never SENTRY_AUTH_TOKEN.
  envPrefix: ['VITE_', 'SENTRY_DSN'],
  test: {
    globals: false,
    projects: [
      {
        extends: true,
        test: {
          name: 'domain',
          environment: 'node',
          include: ['src/domain/**/*.test.ts', 'src/env.test.ts', 'src/styles/**/*.test.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'ui',
          environment: 'jsdom',
          setupFiles: ['./src/test/setup.ts'],
          include: ['src/**/*.test.tsx', 'src/app/**/*.test.ts', 'src/observability/**/*.test.ts'],
        },
      },
    ],
  },
})
