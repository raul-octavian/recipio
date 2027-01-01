import { defineConfig } from 'vitest/config'

// Database integration tests run in the node environment against local Supabase only.
// Kept out of vitest.config.ts unit/component projects so `npm test` never needs Docker.
export default defineConfig({
  test: {
    name: 'db',
    environment: 'node',
    include: ['tests/db/**/*.test.ts'],
    globalSetup: ['./tests/db/global-setup.ts'],
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
})
