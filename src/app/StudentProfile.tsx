import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { doc, getDocFromServer, runTransaction } from 'firebase/firestore'
import type { Firestore } from 'firebase/firestore'
import { firebase } from '../data/firebase'
import { AccessPage, SignOutButton } from './Account'
import { clearPreviousProgress, getPreviousProgress, importPreviousProgress } from './progress'

const usernamePattern = /^[a-z0-9_]{3,20}$/

function readUsername(value: unknown) {
  if (typeof value !== 'string' || !usernamePattern.test(value)) throw new Error('Invalid student profile')
  return value
}

async function claimUsername(db: Firestore, uid: string, username: string) {
  const profile = doc(db, 'users', uid)
  const claim = doc(db, 'usernames', username)
  try {
    return await runTransaction(db, async transaction => {
      const existingProfile = await transaction.get(profile)
      if (existingProfile.exists()) return readUsername(existingProfile.data().username)
      if ((await transaction.get(claim)).exists()) return null

      transaction.set(claim, { claimed: true })
      transaction.set(profile, { username })
      return username
    })
  } catch (error) {
    if ((error as { code?: string } | null)?.code !== 'permission-denied') throw error
    // Another transaction may reserve the name before these writes are evaluated.
    const existingProfile = await getDocFromServer(profile)
    if (existingProfile.exists()) return readUsername(existingProfile.data().username)
    if ((await getDocFromServer(claim)).exists()) return null
    throw error
  }
}

export function StudentProfile({ uid, children }: { uid: string; children: (username: string) => ReactNode }) {
  const [username, setUsername] = useState<string | null>()
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    if (!firebase) return
    let current = true
    void getDocFromServer(doc(firebase.db, 'users', uid)).then(profile => {
      if (current) setUsername(profile.exists() ? readUsername(profile.data().username) : null)
    }).catch(() => {
      if (current) setFailed(true)
    })
    return () => { current = false }
  }, [uid, retry])

  if (username) return <PreviousProgress uid={uid}>{children(username)}</PreviousProgress>
  if (username === null) return <UsernameForm uid={uid} onClaim={setUsername} />

  return <AccessPage title="Your student profile">
    {failed ? <>
      <p className="account-error" role="alert">Could not load your profile. Check your connection and try again.</p>
      <div className="access-actions">
        <button className="button primary" type="button" onClick={() => { setFailed(false); setRetry(current => current + 1) }}>Try again</button>
        <SignOutButton />
      </div>
    </> : <p role="status">Checking your username…</p>}
  </AccessPage>
}

function UsernameForm({ uid, onClaim }: { uid: string; onClaim: (username: string) => void }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!firebase || busy) return
    const username = value.trim().toLowerCase()
    if (!usernamePattern.test(username)) {
      setError('Use 3–20 letters, numbers, or underscores.')
      return
    }
    setBusy(true); setError('')
    try {
      const claimed = await claimUsername(firebase.db, uid, username)
      if (claimed) onClaim(claimed)
      else setError('That username is taken. Choose another one.')
    } catch {
      setError('Could not check your username. Check your connection and try again.')
    } finally { setBusy(false) }
  }

  return <AccessPage title="Choose your username" description="Choose a unique name for your student account.">
    <form className="account-form" onSubmit={submit} aria-busy={busy}>
      <label>Username<input type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={20} required disabled={busy} value={value} aria-describedby="username-hint" onChange={event => { setValue(event.target.value); setError('') }} /></label>
      <p id="username-hint" className="muted">Use 3–20 letters, numbers, or underscores. Uppercase and lowercase count as the same name.</p>
      <button className="button primary" type="submit" disabled={busy}>{busy ? 'Checking availability…' : 'Claim username'}</button>
      {error && <p className="account-error" role="alert">{error}</p>}
    </form>
    <SignOutButton disabled={busy} />
  </AccessPage>
}

function PreviousProgress({ uid, children }: { uid: string; children: ReactNode }) {
  const [needsDecision, setNeedsDecision] = useState(() => getPreviousProgress().length > 0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!needsDecision) {
      try { clearPreviousProgress() }
      catch { /* Storage can be inaccessible in some browser modes. */ }
    }
  }, [needsDecision])

  async function finish(importProgress: boolean) {
    if (busy) return
    setBusy(true); setError('')
    try {
      if (importProgress) await importPreviousProgress(uid, getPreviousProgress())
      clearPreviousProgress()
      setNeedsDecision(false)
    } catch {
      setError('Could not finish moving or clearing this progress. Try again.')
    } finally { setBusy(false) }
  }

  if (!needsDecision) return children
  return <AccessPage title="Move your previous progress?" description="This browser has progress from before accounts were required. Move it to this account if it belongs to you.">
    <div className="access-actions" aria-busy={busy}>
      <button className="button primary" type="button" disabled={busy} onClick={() => void finish(true)}>{busy ? 'Working…' : 'Move to my account'}</button>
      <button className="button secondary" type="button" disabled={busy} onClick={() => void finish(false)}>Discard browser progress</button>
      <SignOutButton disabled={busy} />
    </div>
    {error && <p className="account-error" role="alert">{error}</p>}
  </AccessPage>
}
