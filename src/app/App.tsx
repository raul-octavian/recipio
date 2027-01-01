import { getEnv } from '../env'
import { en } from '../strings/en'

export function App() {
  const environment = getEnv()
  const isBackendConfigured = environment.supabaseUrl !== undefined && environment.supabaseAnonKey !== undefined

  return (
    <main data-env-mode={environment.mode}>
      <h1>{en.appTitle}</h1>
      <p>{en.appTagline}</p>
      <p>{isBackendConfigured ? en.backendConfigured : en.backendNotConfigured}</p>
    </main>
  )
}
