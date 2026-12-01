import { useState } from 'react'
import type { FormEvent } from 'react'
import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { Cloud, LogOut, UserRound } from 'lucide-react'
import { firebase } from '../data/firebase'
import { useAuth } from './auth'
import { useProgress } from './progress'

type Form = 'sign-in' | 'register' | 'reset'

const forms = {
  'sign-in': { title: 'Sign in', action: 'Sign in' },
  register: { title: 'Create your account', action: 'Create account' },
  reset: { title: 'Reset your password', action: 'Send reset link' },
}

function authError(error: unknown) {
  const code = (error as { code?: string } | null)?.code
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') return 'The email or password was incorrect.'
  if (code === 'auth/email-already-in-use') return 'An account already uses this email. Sign in or reset your password.'
  if (code === 'auth/weak-password' || code === 'auth/password-does-not-meet-requirements') return 'Choose a stronger password that meets the account requirements.'
  if (code === 'auth/too-many-requests') return 'Too many attempts. Try again in a few minutes.'
  if (code === 'auth/network-request-failed') return 'Check your connection and try again.'
  if (code === 'auth/operation-not-allowed') return 'Email sign-in is currently unavailable.'
  return 'That request could not be completed. Please try again.'
}

export function Account() {
  const { user, loading } = useAuth()
  const { syncStatus } = useProgress()
  const [form, setForm] = useState<Form>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const current = forms[form]

  function switchForm(next: Form) { setForm(next); setPassword(''); setFeedback(''); setError('') }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!firebase || busy) return
    setBusy(true); setFeedback(''); setError('')
    try {
      if (form === 'register') await createUserWithEmailAndPassword(firebase.auth, email.trim(), password)
      else if (form === 'sign-in') await signInWithEmailAndPassword(firebase.auth, email.trim(), password)
      else {
        try { await sendPasswordResetEmail(firebase.auth, email.trim()) }
        catch (cause) { if ((cause as { code?: string } | null)?.code !== 'auth/user-not-found') throw cause }
        setFeedback('If an account exists for this email, you’ll receive a password reset link.')
      }
      setPassword('')
    } catch (cause) { setError(authError(cause)) }
    finally { setBusy(false) }
  }

  async function leave() {
    if (!firebase || busy) return
    setBusy(true); setError('')
    try { await signOut(firebase.auth); setEmail(''); switchForm('sign-in') }
    catch (cause) { setError(authError(cause)) }
    finally { setBusy(false) }
  }

  return <><header className="page-heading"><p className="eyebrow"><UserRound size={15} aria-hidden="true" /> Student account</p><h1>{user ? 'Your account' : 'Study on any device'}</h1></header>
    <section className="panel standalone account-panel" aria-busy={busy || loading}>
      {loading ? <p role="status">Checking your sign-in…</p> : !firebase ? <><h2>Local study mode</h2><p className="muted">This build keeps progress in your browser. Cloud accounts become available when Firebase is configured.</p></> : user ? <><h2>{user.email ?? 'Signed in'}</h2><p className="account-sync"><Cloud size={19} aria-hidden="true" />{syncStatus}</p><button type="button" className="button secondary" disabled={busy} onClick={leave}><LogOut size={17} aria-hidden="true" />Sign out</button></> : <>
        <h2>{current.title}</h2><p className="muted">Sync reviewed chapters, training days, saved traps and quiz history.</p>
        <form className="account-form" onSubmit={submit}><label>Email<input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required /></label>{form !== 'reset' && <label>Password<input type="password" autoComplete={form === 'register' ? 'new-password' : 'current-password'} minLength={form === 'register' ? 8 : undefined} required value={password} onChange={event => setPassword(event.target.value)} /></label>}
          {form === 'register' && <p className="muted">Use at least eight characters.</p>}
          <button className="button primary" disabled={busy} type="submit">{busy ? 'Please wait…' : current.action}</button>
        </form>
        <div className="account-links">{form !== 'sign-in' && <button type="button" disabled={busy} onClick={() => switchForm('sign-in')}>Back to sign in</button>}{form === 'sign-in' && <><button type="button" disabled={busy} onClick={() => switchForm('register')}>Create an account</button><button type="button" disabled={busy} onClick={() => switchForm('reset')}>Forgot password?</button></>}</div>
      </>}
      {feedback && <p role="status">{feedback}</p>}{error && <p className="account-error" role="alert">{error}</p>}
    </section></>
}
