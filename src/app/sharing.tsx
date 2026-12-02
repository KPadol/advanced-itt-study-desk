import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Send, X } from 'lucide-react'
import { inviteFriend, otherFriend, watchFriendships } from '../data/social'
import type { Friendship, ShareContent } from '../data/social'

const ShareContext = createContext<{ username: string; share: (content: ShareContent) => void } | null>(null)

export function useSharing() {
  const context = useContext(ShareContext)
  if (!context) throw new Error('SharingProvider is required')
  return context
}

export function useFriendships(username: string) {
  const [links, setLinks] = useState<Friendship[]>()
  const [failure, setFailure] = useState(false)
  useEffect(() => watchFriendships(username, value => { setLinks(value); setFailure(false) }, () => setFailure(true)), [username])
  return { links, failure }
}

export function SharingProvider({ username, children }: { username: string; children: ReactNode }) {
  const [item, setItem] = useState<ShareContent>()
  return <ShareContext.Provider value={{ username, share: setItem }}>
    {children}
    {item && <ShareDialog item={item} username={username} onClose={() => setItem(undefined)} />}
  </ShareContext.Provider>
}

function ShareDialog({ item, username, onClose }: { item: ShareContent; username: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const { links, failure } = useFriendships(username)
  const [recipient, setRecipient] = useState('')
  const [typed, setTyped] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState<{ name: string; pending: boolean }>()
  const friends = (links ?? []).filter(link => link.state === 'accepted')
  const finalRecipient = recipient || (item.kind === 'code' ? typed : '')

  useLayoutEffect(() => { dialog.current?.showModal() }, [])

  async function send(event: FormEvent) {
    event.preventDefault()
    if (!finalRecipient.trim() || sending) return
    setSending(true)
    setError('')
    try { setSent(await inviteFriend(username, finalRecipient, item)) }
    catch (err) { setError(err instanceof Error && !('code' in err) ? err.message : 'Couldn’t share this item. Try again.') }
    finally { setSending(false) }
  }

  return <dialog className="share-dialog" ref={dialog} aria-labelledby={title} onClose={onClose}
    onCancel={event => { if (sending) event.preventDefault() }}
    onClick={event => { if (!sending && event.target === event.currentTarget) dialog.current?.close() }}>
    <div className="share-card">
      <header><h2 id={title}>Share with a friend</h2><button type="button" className="icon-button" disabled={sending} aria-label="Close sharing" onClick={() => dialog.current?.close()}><X size={19} aria-hidden="true" /></button></header>
      <p className="share-item-title">{item.title}</p>
      {sent ? <>
        <p role="status">{sent.pending ? `Request and code sent to @${sent.name}. They can open the file after accepting.` : `Shared with @${sent.name}.`}</p>
        <Link className="button secondary" to={`/friends?with=${encodeURIComponent(sent.name)}`} onClick={() => dialog.current?.close()}>Open Friends</Link>
      </> : <form className="study-entry-form" onSubmit={send}>
        {friends.length > 0 && <label>Friend<select value={recipient} disabled={sending} onChange={event => setRecipient(event.target.value)}>
          <option value="">{item.kind === 'code' ? 'Choose a friend or enter a username' : 'Choose a friend'}</option>
          {friends.map(friend => { const name = otherFriend(friend, username); return <option key={name} value={name}>@{name}</option> })}
        </select></label>}
        {!links && !failure && <p role="status">Loading friends…</p>}
        {failure && <p role="alert">Couldn’t load friends.</p>}
        {item.kind === 'code' && !recipient && <label>Username<input value={typed} maxLength={21} disabled={sending} placeholder="@student" onChange={event => setTyped(event.target.value)} /></label>}
        {links && !friends.length && item.kind !== 'code' && <p>Add a classmate in <Link to="/friends" onClick={() => dialog.current?.close()}>Friends</Link> to share this item.</p>}
        {error && <p className="account-error" role="alert">{error}</p>}
        <button type="submit" className="button primary" disabled={!finalRecipient.trim() || sending}><Send size={16} aria-hidden="true" />{sending ? 'Sending…' : 'Send'}</button>
      </form>}
    </div>
  </dialog>
}
