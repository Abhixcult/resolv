import { useEffect, useState } from 'react'
import { signInWithPopup } from 'firebase/auth'
import { auth, googleProvider } from './firebase'
import { ColorModeToggle } from './colorMode'

export function SignIn({ onSignedIn }: { onSignedIn: () => void }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    document.title = 'Sign in · Stride'
  }, [])

  async function handleSignIn() {
    setBusy(true)
    setError('')
    try {
      await signInWithPopup(auth, googleProvider)
      onSignedIn()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not sign you in.')
      setBusy(false)
    }
  }

  return (
    <main className="auth" id="main-content" tabIndex={-1}>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main-content')?.focus()
        }}
      >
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
        <button
          className="primary google-signin-btn"
          onClick={handleSignIn}
          disabled={busy}
          style={{ width: '100%', marginTop: '1rem' }}
        >
          {busy ? 'Signing you in…' : 'Sign in with Google'}
        </button>
        <p className="hint">Sign in with your Google account. No email link needed.</p>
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