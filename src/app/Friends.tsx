import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, CodeXml, ExternalLink, MessageSquare, Send, UserPlus } from 'lucide-react'
import { CodeBlock } from '../components/ui/CodeBlock'
import { changeFriendship, inviteFriend, otherFriend, safeSharedUrl, sendFriendMessage, watchConversation } from '../data/social'
import type { FriendMessage, Friendship } from '../data/social'
import { useFriendships, useSharing } from './sharing'

export default function Friends() {
  const { username } = useSharing()
  const { links, failure } = useFriendships(username)
  const [params, setParams] = useSearchParams()
  const [name, setName] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmingRemoval, setConfirmingRemoval] = useState('')
  const friends = (links ?? []).filter(link => link.state === 'accepted')
  const requests = (links ?? []).filter(link => link.state === 'pending')
  const selected = params.get('with')
  const active = selected ? friends.find(link => otherFriend(link, username) === selected) : friends[0]

  async function add(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setBusy(true); setNotice('')
    try {
      const result = await inviteFriend(username, name)
      setNotice(`Request sent to @${result.name}.`)
      setName('')
    } catch (err) { setNotice(err instanceof Error && !('code' in err) ? err.message : 'Couldn’t send the request.') }
    finally { setBusy(false) }
  }

  async function update(link: Friendship, state: 'accepted' | 'closed') {
    if (busy) return
    setBusy(true); setNotice('')
    try {
      await changeFriendship(link.id, username, state)
      setConfirmingRemoval('')
      if (state === 'accepted') setParams({ with: otherFriend(link, username) })
      if (state === 'closed' && active?.id === link.id) setParams({})
    } catch { setNotice('Couldn’t update the friendship. Try again.') }
    finally { setBusy(false) }
  }

  return <>
    <header className="page-heading"><h1>Friends</h1><p className="muted">Connect with classmates and share work privately.</p></header>
    <div className="friends-layout">
      <aside className="panel standalone friends-sidebar">
        <form className="study-entry-form friend-add" onSubmit={add}>
          <label>Add by username<input value={name} onChange={event => setName(event.target.value)} maxLength={21} placeholder="@classmate" disabled={busy} required /></label>
          <button className="button primary" type="submit" disabled={busy || !name.trim()}><UserPlus size={17} aria-hidden="true" /> Add friend</button>
        </form>
        {notice && <p role="status">{notice}</p>}
        {failure && <p role="alert">Couldn’t load friends. Check your connection and refresh.</p>}
        {!links && !failure && <p role="status">Loading friends…</p>}
        {requests.length > 0 && <section className="friend-requests" aria-label="Friend requests">
          <h2>Requests</h2>
          {requests.map(link => {
            const outgoing = link.requester === username
            return <div className="friend-request" key={link.id}>
              <strong>@{otherFriend(link, username)}</strong>
              <small>{outgoing ? 'Waiting for acceptance' : link.inviteId ? 'Sent you a Python file' : 'Wants to connect'}</small>
              <div className="entry-actions">
                {!outgoing && <button className="button primary" type="button" disabled={busy} onClick={() => void update(link, 'accepted')}><Check size={15} aria-hidden="true" /> Accept</button>}
                <button className="button secondary" type="button" disabled={busy} onClick={() => void update(link, 'closed')}>{outgoing ? 'Cancel request' : 'Decline'}</button>
              </div>
            </div>
          })}
        </section>}
        <nav className="friend-list" aria-label="Conversations">
          <h2>Chats</h2>
          {links && !friends.length && <p className="muted">No friends yet.</p>}
          {friends.map(link => {
            const friend = otherFriend(link, username)
            return <button type="button" key={link.id} aria-current={active?.id === link.id ? 'page' : undefined} onClick={() => {
              setConfirmingRemoval(''); setParams({ with: friend })
            }}><MessageSquare size={16} aria-hidden="true" /> @{friend}</button>
          })}
        </nav>
      </aside>
      {active
        ? <Conversation key={active.id} link={active} own={username} remove={confirmingRemoval === active.id}
          onConfirmRemoval={() => setConfirmingRemoval(active.id)} onCancelRemoval={() => setConfirmingRemoval('')}
          onRemove={() => void update(active, 'closed')} changing={busy} />
        : <section className="panel standalone friends-empty"><MessageSquare size={27} aria-hidden="true" /><h2>Select a chat</h2><p className="muted">Chats are available once both classmates have connected.</p></section>}
    </div>
  </>
}

function Conversation({ link, own, remove, onConfirmRemoval, onCancelRemoval, onRemove, changing }: {
  link: Friendship; own: string; remove: boolean; onConfirmRemoval: () => void; onCancelRemoval: () => void; onRemove: () => void; changing: boolean
}) {
  const [messages, setMessages] = useState<FriendMessage[]>()
  const [count, setCount] = useState(60)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const scroll = useRef<HTMLDivElement>(null)
  const stick = useRef(true)
  const name = otherFriend(link, own)

  useEffect(() => watchConversation(link.id, count, setMessages, () => setError('Couldn’t load this conversation.')), [link.id, count])
  useLayoutEffect(() => { if (stick.current && scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight }, [messages])

  async function send(event: FormEvent) {
    event.preventDefault()
    if (busy || !text.trim()) return
    setBusy(true); setError('')
    try { await sendFriendMessage(link, own, text); setText(''); stick.current = true }
    catch { setError('Couldn’t send this message. Try again.') }
    finally { setBusy(false) }
  }

  return <section className="panel conversation" aria-label={`Chat with @${name}`}>
    <header className="conversation-heading">
      <h2>@{name}</h2>
      {remove ? <div className="entry-actions">
        <button className="button secondary" type="button" onClick={onRemove} disabled={changing}>Confirm removal</button>
        <button className="button secondary" type="button" onClick={onCancelRemoval}>Cancel</button>
      </div> : <button className="button secondary" type="button" onClick={onConfirmRemoval}>Remove friend</button>}
    </header>
    <div className="conversation-messages" ref={scroll} onScroll={event => {
      const el = event.currentTarget
      stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 70
    }}>
      {messages?.length === count && <button type="button" className="button secondary" onClick={() => {
        stick.current = false; setCount(current => current + 60)
      }}>Load earlier messages</button>}
      {!messages && !error && <p role="status">Loading conversation…</p>}
      {messages?.length === 0 && <p className="muted">No messages yet.</p>}
      {messages?.map(message => <div className={`friend-message${message.sender === own ? ' own-message' : ''}`} key={message.id}>
        <div className="message-meta"><strong>{message.sender === own ? 'You' : `@${message.sender}`}</strong>
          {message.sentAt && <time dateTime={message.sentAt.toDate().toISOString()}>{message.sentAt.toDate().toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</time>}
        </div>
        <MessageContent message={message} pair={link.id} />
      </div>)}
    </div>
    <form className="friend-composer" onSubmit={send}>
      <label className="sr-only" htmlFor="friend-message">Message</label>
      <textarea id="friend-message" rows={2} maxLength={4000} placeholder="Write a message" value={text} onChange={event => setText(event.target.value)} disabled={busy} />
      <button className="button primary" type="submit" disabled={busy || !text.trim()}><Send size={17} aria-hidden="true" /> Send</button>
      {error && <p className="account-error" role="alert">{error}</p>}
    </form>
  </section>
}

function MessageContent({ message, pair }: { message: FriendMessage; pair: string }) {
  if (message.kind === 'text') {
    const parts = message.text.split(/(?:^|\r?\n)```([A-Za-z0-9_+#.-]*)[ \t]*\r?\n([\s\S]*?)\r?\n```(?=\r?\n|$)/)
    return parts.map((part, i) => i % 3 === 1 ? <CodeBlock key={i} language={part || 'Code'} code={parts[i + 1]} />
      : i % 3 === 0 && part ? <p className="friend-message-text" key={i}>{part}</p> : null)
  }
  if (message.kind === 'code') {
    const params = new URLSearchParams({ shared: message.id, from: pair })
    if (message.task) params.set('challenge', message.task)
    return <>
      <strong className="message-title">{message.title}</strong>
      <CodeBlock language="Python" code={message.text} />
      <Link className="button secondary" to={`/python-lab?${params}`}><CodeXml size={16} aria-hidden="true" /> Open in editor</Link>
    </>
  }
  const url = safeSharedUrl(message.url)
  return <>
    <strong className="message-title">{message.title}</strong>
    {message.text && <p className="friend-message-text">{message.text}</p>}
    {url && <a className="textbook-link" href={url} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} aria-hidden="true" /> Open link</a>}
  </>
}
