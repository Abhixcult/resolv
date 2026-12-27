import { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth'
import type { User } from '../shared/types'
import { auth } from './firebase'
import { initColorMode } from './colorMode'
import { Shell } from './Shell'
import { SignIn } from './SignIn'
import './style.css'
import './round5.css'

initColorMode()

function firebaseUserToUser(fu: FirebaseUser | null): User | null {
  if (!fu) return null
  return {
    sub: fu.uid,
    name: fu.displayName || undefined,
    email: fu.email || undefined,
    picture: fu.photoURL || undefined,
  }
}

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fu) => {
      setUser(firebaseUserToUser(fu))
      setLoaded(true)
    })
    return () => unsub()
  }, [])

  const onSignedIn = useCallback(() => {
    // Auth state listener will update user automatically
  }, [])

  const onSignedOut = useCallback(() => {
    // Auth state listener will update user automatically
  }, [])

  if (!loaded)
    return (
      <div className="boot">
        <div className="spinner" aria-label="Loading" />
      </div>
    )

  if (!user) return <SignIn onSignedIn={onSignedIn} />
  return <Shell user={user} onSignedOut={onSignedOut} />
}

createRoot(document.getElementById('root')!).render(<App />)