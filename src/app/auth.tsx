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
    if (!firebase) return
    return onAuthStateChanged(firebase.auth, user => setState({ user, status: 'ready' }), () => {
      setState({ user: null, status: 'unavailable' })
    })
  }, [])

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}

export function useAuth() { return useContext(AuthContext) }
