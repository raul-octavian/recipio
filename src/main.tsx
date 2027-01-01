import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { en } from './strings/en'

const container = document.getElementById('root')
if (container === null) {
  throw new Error(en.rootElementMissing)
}

document.title = en.appTitle

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
