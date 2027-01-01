import { getEnv } from '../env'
import { en } from '../strings/en'

export function App() {
  const environment = getEnv()
  const isBackendConfigured = environment.supabaseUrl !== undefined && environment.supabaseAnonKey !== undefined

  return (
    <main className="min-h-screen bg-paper p-4 text-ink font-sans text-base tablet:p-6 desktop:p-8" data-env-mode={environment.mode}>
      <h1 className="font-serif text-title-page text-ink">{en.appTitle}</h1>
      <p>{en.appTagline}</p>
      <p>{isBackendConfigured ? en.backendConfigured : en.backendNotConfigured}</p>
    </main>
  )
}
