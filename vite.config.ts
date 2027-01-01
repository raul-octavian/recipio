import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// SPA only: no server rendering. The service worker arrives in a later ticket.
export default defineConfig({
  plugins: [react()],
})
