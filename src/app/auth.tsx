import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import type { User } from 'firebase/auth'
import { firebase } from '../data/firebase'

type AuthState = { user: User; status: 'ready' } | { user: null; status: 'loading' | 'ready' | 'unavailable' }

const AuthContext = createContext<AuthState>({ user: null, status: 'loading' })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, status: firebase ? 'loading' : 'unavailable' })

  useEffect(() => {
    const client = firebase
    if (!client) return
    let active = true
    let unsubscribe: (() => void) | undefined
    void client.authReady.then(ready => {
      if (!active) return
      if (ready) {
        unsubscribe = onAuthStateChanged(client.auth, user => setState({ user, status: 'ready' }), () => {
          setState({ user: null, status: 'unavailable' })
        })
      } else {
        setState({ user: null, status: 'unavailable' })
      }
    })
    return () => { active = false; unsubscribe?.() }
  }, [])

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}

export function useAuth() { return useContext(AuthContext) }
