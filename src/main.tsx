import './styles/theme.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { getRootErrorHandlers, initSentry } from './observability/sentry'
import { en } from './strings/en'

const container = document.getElementById('root')
if (container === null) {
  throw new Error(en.rootElementMissing)
}

document.title = en.appTitle

// No-op unless SENTRY_DSN is configured, so the app runs normally without Sentry.
initSentry()

createRoot(container, getRootErrorHandlers()).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
