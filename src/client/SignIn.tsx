import { useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { FirebaseAuthentication } from '@capacitor-firebase/authentication'
import { GoogleAuthProvider, signInWithCredential, signInWithPopup } from 'firebase/auth'
import { auth } from './firebase'
import { GCAL_SCOPE, saveGcalToken } from './gcal'
import { ColorModeToggle } from './colorMode'
import { ResolvLogo } from './ResolvLogo'
import { navigate } from './store'

function GoogleGlyph() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.27c0-.82-.07-1.64-.22-2.44H12v4.62h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.57-5.15 3.57-8.8Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.92l-3.87-3c-1.07.72-2.45 1.15-4.08 1.15-3.14 0-5.8-2.12-6.75-4.97H1.25v3.11A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.25 14.26a7.2 7.2 0 0 1 0-4.52V6.63H1.25a12 12 0 0 0 0 10.74l4-3.11Z" />
      <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.25 6.63l4 3.11C6.2 6.89 8.86 4.77 12 4.77Z" />
    </svg>
  )
}

export function SignIn({ onSignedIn }: { onSignedIn: () => void }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const invitePending =
    typeof window !== 'undefined' && window.location.hash.startsWith('#/invite/')

  useEffect(() => {
    document.title = 'Sign in · Resolv'
  }, [])

  async function handleSignIn() {
    setBusy(true)
    setError('')
    try {
      if (Capacitor.isNativePlatform()) {
        // Ask for Calendar permission once, during sign-in.
        const result = await FirebaseAuthentication.signInWithGoogle({ scopes: [GCAL_SCOPE] })
        const idToken = result.credential?.idToken
        if (!idToken) throw new Error('Could not complete Google sign-in on this device.')
        const credential = GoogleAuthProvider.credential(idToken)
        await signInWithCredential(auth, credential)
        const accessToken = result.credential?.accessToken
        if (accessToken) saveGcalToken(accessToken, 3400, true)
      } else {
        // Ask for Calendar permission once, during sign-in, so sync needs no extra popup.
        const provider = new GoogleAuthProvider()
        provider.addScope(GCAL_SCOPE)
        const result = await signInWithPopup(auth, provider)
        const cred = GoogleAuthProvider.credentialFromResult(result)
        if (cred?.accessToken) saveGcalToken(cred.accessToken, 3400, true)
      }
      // Open the home page after sign-in, unless an invite is waiting to be accepted.
      if (!invitePending) navigate('/')
      onSignedIn()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not sign you in.')
      setBusy(false)
    }
  }

  return (
    <main className="auth resolv-auth" id="main-content" tabIndex={-1}>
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

      {/* Soft editorial corner shapes matching brand guidelines */}
      <svg className="resolv-corner top" viewBox="0 0 260 220" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0 H220 C160 65 95 130 0 210 Z" fill="var(--accent-soft, #f7ddc6)" />
      </svg>
      <svg className="resolv-corner bottom" viewBox="0 0 420 140" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 140 H420 V55 C340 15 245 45 165 88 C95 125 40 95 0 120 Z" fill="var(--accent-soft, #f7ddc6)" />
      </svg>

      <div className="auth-mode-toggle">
        <ColorModeToggle />
      </div>

      <section className="auth-card resolv-auth-card">
        <div className="resolv-hero-mark">
          <ResolvLogo size={148} variant="mark" animated />
        </div>
        <div className="resolv-wordmark">RESOLV</div>
        <h1 className="resolv-tagline">Plan your year around what truly matters</h1>
        <p className="resolv-sub">
          Set intentions, track progress, and make your year count.
        </p>

        <div className="resolv-dots" aria-hidden="true">
          <span className="d1" />
          <span className="d2" />
          <span className="d3" />
        </div>

        {invitePending && (
          <p className="resolv-sub invite-signin-note">You have an invite. Sign in to accept it.</p>
        )}

        <button
          className="resolv-google-btn"
          onClick={handleSignIn}
          disabled={busy}
          type="button"
        >
          <GoogleGlyph />
          <span>{busy ? 'Signing you in…' : 'Continue with Google'}</span>
        </button>

        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}

        <p className="resolv-legal">
          Sign in securely with your Google account. Your progress stays private in your cloud account.
        </p>
      </section>
    </main>
  )
}
