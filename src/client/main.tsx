import { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import type { Session } from '../shared/types'
import { request } from './api'
import { initColorMode } from './colorMode'
import { Shell } from './Shell'
import { SignIn } from './SignIn'
import './style.css'
import './round5.css'

initColorMode()

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      setSession(await request<Session>('/api/session'))
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the app. Please try again.')
    } finally {
      setLoaded(true)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  if (!loaded)
    return (
      <div className="boot">
        <div className="spinner" aria-label="Loading" />
      </div>
    )

  if (error)
    return (
      <div className="boot">
        <div className="boot-card">
          <p role="alert" className="error">
            {error}
          </p>
          <button
            className="primary"
            onClick={() => {
              setLoaded(false)
              void load()
            }}
          >
            Try again
          </button>
        </div>
      </div>
    )

  if (!session) return null
  if (!session.user) return <SignIn session={session} onSignedIn={load} />
  return (
    <Shell
      session={session}
      user={session.user}
      onSignedOut={() => void load()}
    />
  )
}

createRoot(document.getElementById('root')!).render(<App />)
