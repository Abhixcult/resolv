import { useEffect, useRef, useState } from 'react'
import type { Session } from '../shared/types'
import { request } from './api'
import { ColorModeToggle } from './colorMode'

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize(config: {
            client_id: string
            callback: (response: { credential?: string }) => void
          }): void
          renderButton(parent: HTMLElement, options: Record<string, unknown>): void
        }
      }
    }
  }
}

let googleScript: Promise<void> | null = null

function loadGoogleScript(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve()
  if (googleScript) return googleScript
  googleScript = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      googleScript = null
      reject(new Error('Could not load Google sign-in.'))
    }
    document.head.appendChild(script)
  })
  return googleScript
}

export function SignIn({
  session,
  onSignedIn,
}: {
  session: Session
  onSignedIn: () => Promise<void>
}) {
  const slot = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const clientId = session.googleClientId

  async function finish(credential: string) {
    setBusy(true)
    setError('')
    try {
      await request('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential }),
      })
      await onSignedIn()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not sign you in.')
      setBusy(false)
    }
  }

  useEffect(() => {
    document.title = 'Sign in · Stride'
  }, [])

  useEffect(() => {
    if (!clientId || !slot.current) return
    let cancelled = false
    void (async () => {
      try {
        await loadGoogleScript()
        if (cancelled || !slot.current || !window.google) return
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (!response.credential) {
              setError('Google did not send a sign-in token. Please try again.')
              return
            }
            void finish(response.credential)
          },
        })
        window.google.accounts.id.renderButton(slot.current, {
          theme: 'filled_black',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          logo_alignment: 'center',
          width: 320,
        })
      } catch {
        if (!cancelled)
          setError('Could not load Google sign-in. Check your connection and try again.')
      }
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId])

  return (
    <main className="auth" id="main-content" tabIndex={-1}>
      <a className="skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); document.getElementById('main-content')?.focus() }}>
        Skip to main content
      </a>
      <div className="auth-mode-toggle">
        <ColorModeToggle />
      </div>
      <section className="auth-card">
        <div className="brand">
          <span className="brand-mark">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 14l5-5 4 4 5-5" />
              <path d="M5 20l5-5 4 4 5-5" opacity="0.6" />
            </svg>
          </span>
          <span>Stride</span>
        </div>
        <h1>
          Set goals.
          <br />
          <span>Level up.</span> Feel great.
        </h1>
        <p className="auth-sub">
          Track health, money, mind and more. Every check-in earns XP, builds
          streaks and unlocks badges.
        </p>
        {clientId ? (
          <>
            <div className="google-slot" ref={slot} />
            {busy && <p className="hint">Signing you in…</p>}
            <p className="hint">Sign in with your Google account. No email link needed.</p>
          </>
        ) : (
          <div className="setup">
            <h2>Google sign-in needs one free key</h2>
            <ol>
              <li>
                Open{' '}
                <a
                  href="https://console.cloud.google.com/apis/credentials"
                  target="_blank"
                  rel="noreferrer"
                >
                  Google Cloud Console → Credentials
                </a>{' '}
                (free).
              </li>
              <li>
                Create an OAuth client ID of type <b>Web application</b>.
              </li>
              <li>Add this page's address as an Authorized JavaScript origin.</li>
              <li>
                Copy the Client ID and save it as the <code>GOOGLE_CLIENT_ID</code>{' '}
                secret.
              </li>
            </ol>
            <p className="hint">After the Client ID is saved, the Google button appears here.</p>
          </div>
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <ul className="auth-features">
          <li>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="8" />
              <circle cx="12" cy="12" r="3.4" />
            </svg>
            Any goal, any category
          </li>
          <li>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3c3 2.5 4.5 6 4 10l-4 3-4-3c-.5-4 1-7.5 4-10Z" />
              <path d="M8.5 16l-1.5 4 3-1.5M15.5 16l1.5 4-3-1.5" />
            </svg>
            Streaks and XP levels
          </li>
          <li>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="9" r="5.5" />
              <path d="M8.5 13.5 7 21l5-2.6L17 21l-1.5-7.5" />
            </svg>
            Badges for real progress
          </li>
        </ul>
      </section>
    </main>
  )
}
