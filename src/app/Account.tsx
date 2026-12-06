import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { createUserWithEmailAndPassword, GoogleAuthProvider, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth'
import type { Auth } from 'firebase/auth'
import { Cloud, CodeXml, LogOut, UserRound } from 'lucide-react'
import googleMark from '../assets/google-g.png'
import { firebase } from '../data/firebase'
import { useAuth } from './auth'
import { useProgress } from './progress'

type Form = 'sign-in' | 'register' | 'reset'

const actions: Record<Form, string> = {
  'sign-in': 'Sign in with email',
  register: 'Create account with email',
  reset: 'Send reset link',
}

function authError(error: unknown) {
  const code = (error as { code?: string } | null)?.code
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') return 'The email or password was incorrect.'
  if (code === 'auth/email-already-in-use') return 'An account already uses this email. Try signing in or resetting your password.'
  if (code === 'auth/account-exists-with-different-credential') return 'This email already has an account. Use its original sign-in method.'
  if (code === 'auth/weak-password' || code === 'auth/password-does-not-meet-requirements') return 'Choose a stronger password that meets the account requirements.'
  if (code === 'auth/too-many-requests') return 'Too many attempts. Try again in a few minutes.'
  if (code === 'auth/network-request-failed') return 'Check your connection and try again.'
  if (code === 'auth/popup-blocked') return 'Allow pop-ups for this site, then try Google sign-in again.'
  if (code === 'auth/unauthorized-domain' || code === 'auth/operation-not-allowed') return 'This sign-in method is currently unavailable.'
  return 'That request could not be completed. Please try again.'
}

export function AccessPage({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return <main className="access-page">
    <section className="panel access-card" aria-labelledby="access-title">
      <p className="access-brand"><span className="brand-mark" aria-hidden="true"><CodeXml size={15} strokeWidth={1.8} /></span>ADV ITT · AICITSS</p>
      <header className="access-header">
        <h1 id="access-title">{title}</h1>
        {description && <p className="muted">{description}</p>}
      </header>
      {children}
    </section>
    <p className="access-foot">A private study desk for the ICAI Advanced ITT programme.</p>
  </main>
}

export function AccountGate({ status }: { status: 'loading' | 'ready' | 'unavailable' }) {
  return <AccessPage title="Create Account Or Sign In" description="Use your student account to access the Study Desk and pick up where you left off.">
    {status === 'loading' ? <p role="status">Checking your sign-in…</p>
      : status === 'unavailable' || !firebase
        ? <p role="alert" className="account-error">Student sign-in is unavailable. Reload the page to try again.</p>
        : <AccountForm auth={firebase.auth} />}
  </AccessPage>
}

function AccountForm({ auth }: { auth: Auth }) {
  const [form, setForm] = useState<Form>('register')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState<'email' | 'google' | null>(null)

  function switchForm(next: Form) {
    setForm(next); setPassword(''); setFeedback(''); setError('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setPending('email'); setFeedback(''); setError('')
    try {
      if (form === 'register') await createUserWithEmailAndPassword(auth, email.trim(), password)
      else if (form === 'sign-in') await signInWithEmailAndPassword(auth, email.trim(), password)
      else {
        try { await sendPasswordResetEmail(auth, email.trim()) }
        catch (cause) { if ((cause as { code?: string } | null)?.code !== 'auth/user-not-found') throw cause }
        setFeedback('If an account exists for this email, you’ll receive a password reset link.')
      }
    } catch (cause) {
      setError(authError(cause))
    } finally {
      setPassword(''); setPending(null)
    }
  }

  async function continueWithGoogle() {
    if (pending) return
    setPending('google'); setFeedback(''); setError('')
    try {
      await signInWithPopup(auth, new GoogleAuthProvider())
    } catch (cause) {
      if ((cause as { code?: string } | null)?.code !== 'auth/popup-closed-by-user') setError(authError(cause))
    } finally {
      setPending(null)
    }
  }

  return <div aria-busy={Boolean(pending)}>
    {form !== 'reset' && <>
      <button className="button google-button" type="button" disabled={Boolean(pending)} onClick={continueWithGoogle}>
        <img src={googleMark} alt="" width={18} height={18} />
        {pending === 'google' ? 'Opening Google…' : 'Continue with Google'}
      </button>
      <div className="access-divider">or use email</div>
      <div className="segmented access-options" aria-label="Email account action" role="group">
        <button type="button" aria-pressed={form === 'register'} disabled={Boolean(pending)} onClick={() => switchForm('register')}>Create account</button>
        <button type="button" aria-pressed={form === 'sign-in'} disabled={Boolean(pending)} onClick={() => switchForm('sign-in')}>Sign in</button>
      </div>
    </>}
    {form === 'reset' && <h2>Reset your password</h2>}
    <form className="account-form" onSubmit={submit}>
      <label>Email<input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required /></label>
      {form !== 'reset' && <label>Password<input type="password" autoComplete={form === 'register' ? 'new-password' : 'current-password'} minLength={form === 'register' ? 8 : undefined} required value={password} onChange={event => setPassword(event.target.value)} aria-describedby={form === 'register' ? 'password-hint' : undefined} /></label>}
      {form === 'register' && <p id="password-hint" className="muted">Use at least eight characters.</p>}
      <button className="button primary" disabled={Boolean(pending)} type="submit">{pending === 'email' ? 'Please wait…' : actions[form]}</button>
    </form>
    <div className="account-links">
      {form === 'reset' && <button type="button" disabled={Boolean(pending)} onClick={() => switchForm('sign-in')}>Back to sign in</button>}
      {form === 'sign-in' && <button type="button" disabled={Boolean(pending)} onClick={() => switchForm('reset')}>Forgot password?</button>}
    </div>
    {feedback && <p role="status">{feedback}</p>}
    {error && <p className="account-error" role="alert">{error}</p>}
  </div>
}

export function SignOutButton({ disabled = false }: { disabled?: boolean }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function leave() {
    if (!firebase || busy) return
    setBusy(true); setError('')
    try { await signOut(firebase.auth) }
    catch { setError('Could not sign out. Try again.') }
    finally { setBusy(false) }
  }

  return <>
    <button type="button" className="button secondary" disabled={disabled || busy} onClick={leave}><LogOut size={17} aria-hidden="true" />Sign out</button>
    {error && <p className="account-error" role="alert">{error}</p>}
  </>
}

export function Account({ username }: { username: string }) {
  const { user } = useAuth()
  const { syncStatus } = useProgress()
  return <>
    <header className="page-heading"><p className="eyebrow"><UserRound size={15} aria-hidden="true" /> Student account</p><h1>Your account</h1></header>
    <section className="panel standalone account-panel">
      <h2>@{username}</h2>
      {user?.email && <p className="muted">{user.email}</p>}
      <p className="account-sync" role="status"><Cloud size={19} aria-hidden="true" />{syncStatus}</p>
      <SignOutButton />
    </section>
  </>
}
