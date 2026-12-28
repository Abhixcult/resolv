import { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth'
import type { User } from '../shared/types'
import { auth } from './firebase'
import { initColorMode } from './colorMode'
import { Shell } from './Shell'
import { SignIn } from './SignIn'
import { navigate } from './store'
import { readNativeInviteCode } from './social'
import './style.css'
import './round5.css'

initColorMode()

// A link opened in the Android app sends an invite code. Show it at once.
function applyNativeInvite() {
  const code = readNativeInviteCode()
  if (code) navigate(`/invite/${code}`)
}
applyNativeInvite()
window.addEventListener('resolv-invite', applyNativeInvite)

const AUTH_CACHE_KEY = 'resolv:auth-user'

function firebaseUserToUser(fu: FirebaseUser | null): User | null {
  if (!fu) return null
  return {
    sub: fu.uid,
    name: fu.displayName || undefined,
    email: fu.email || undefined,
    picture: fu.photoURL || undefined,
  }
}

// Remember the last signed-in user so the app opens straight to the home page.
function readCachedUser(): User | null {
  try {
    const raw = window.localStorage.getItem(AUTH_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as User
    if (!parsed || typeof parsed.sub !== 'string' || !parsed.sub) return null
    return parsed
  } catch {
    return null
  }
}

function writeCachedUser(user: User | null): void {
  try {
    if (user) window.localStorage.setItem(AUTH_CACHE_KEY, JSON.stringify(user))
    else window.localStorage.removeItem(AUTH_CACHE_KEY)
  } catch {
    // Ignore storage errors.
  }
}

function hasStoredAuthHint(): boolean {
  try {
    return Object.keys(window.localStorage).some((key) => key.startsWith('firebase:authUser'))
  } catch {
    return false
  }
}

function App() {
  const [cached] = useState<User | null>(() => readCachedUser())
  const [user, setUser] = useState<User | null>(cached)
  // Only wait for Firebase Auth when a saved sign-in may still exist.
  const [waiting, setWaiting] = useState(() => !cached && hasStoredAuthHint())

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fu) => {
      const next = firebaseUserToUser(fu)
      setUser(next)
      writeCachedUser(next)
      setWaiting(false)
    })
    return () => unsub()
  }, [])

  const onSignedIn = useCallback(() => {
    // Auth state listener will update user automatically
  }, [])

  const onSignedOut = useCallback(() => {
    // Auth state listener will update user automatically
  }, [])

  if (waiting)
    return (
      <div className="boot">
        <div className="spinner" aria-label="Loading" />
      </div>
    )

  if (!user) return <SignIn onSignedIn={onSignedIn} />
  return <Shell user={user} onSignedOut={onSignedOut} />
}

createRoot(document.getElementById('root')!).render(<App />)