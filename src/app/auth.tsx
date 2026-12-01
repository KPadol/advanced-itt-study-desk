import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import type { User } from 'firebase/auth'
import { firebase } from '../data/firebase'

const AuthContext = createContext<{ user: User | null; loading: boolean }>({ user: null, loading: false })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(Boolean(firebase))

  useEffect(() => {
    if (!firebase) return
    return onAuthStateChanged(firebase.auth, current => {
      setUser(current)
      setLoading(false)
    }, () => setLoading(false))
  }, [])

  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>
}

export function useAuth() { return useContext(AuthContext) }
