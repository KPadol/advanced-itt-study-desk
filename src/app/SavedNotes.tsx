import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ExternalLink, Share2 } from 'lucide-react'
import { Badge } from '../components/ui/StudyUI'
import { liveUnits } from '../data/syllabus-registry'
import type { SavedItem, SavedItemFields } from './progress'
import { useProgress } from './progress'
import { useSharing } from './sharing'

const emptyFields: SavedItemFields = { title: '', note: '', url: '' }

function webLink(value: string) {
  try {
    const url = new URL(value)
    if ((url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password && url.href.length <= 2048) return url.href
  } catch {
    // A link must be an absolute web address.
  }
  return ''
}

export function SavedNotes() {
  const { progress, saveItem, removeItem, toggleBookmark } = useProgress()
  const { share } = useSharing()
  const [fields, setFields] = useState(emptyFields)
  const [editing, setEditing] = useState<string>()
  const [confirmingRemoval, setConfirmingRemoval] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const titleField = useRef<HTMLInputElement>(null)
  const bookmarks = liveUnits.flatMap(unit => (unit.content?.questions ?? [])
    .filter(question => question.trap && progress.bookmarks.includes(`${unit.id}/${question.id}`))
    .map(question => ({ unit, question })))

  function resetForm() {
    setFields(emptyFields)
    setEditing(undefined)
    setError('')
  }

  function edit(item: SavedItem) {
    setFields({ title: item.title, note: item.note, url: item.url })
    setEditing(item.id)
    setConfirmingRemoval(undefined)
    setMessage('')
    setError('')
    titleField.current?.focus()
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const title = fields.title.trim()
    const note = fields.note.trim()
    const rawUrl = fields.url.trim()
    const url = webLink(rawUrl)
    setMessage('')
    if (!title || (!note && !rawUrl)) {
      setError('Enter a title and add a note or a link.')
      return
    }
    if (rawUrl && !url) {
      setError('Enter a valid link starting with https:// or http://.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await saveItem(editing ?? crypto.randomUUID(), { title, note, url })
      resetForm()
      setMessage('Saved to your account.')
    } catch {
      setError('Couldn’t save this item. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function remove(id: string) {
    if (busy) return
    setBusy(true)
    setMessage('')
    setError('')
    try {
      await removeItem(id)
      if (editing === id) resetForm()
      setConfirmingRemoval(undefined)
      setMessage('Item removed.')
    } catch {
      setError('Couldn’t remove this item. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return <>
    <header className="page-heading"><h1>Saved Notes/Links</h1></header>
    <section className="panel standalone saved-note-editor" aria-labelledby="saved-note-editor-heading">
      <h2 id="saved-note-editor-heading">{editing ? 'Edit note or link' : 'Add a note or link'}</h2>
      <form className="study-entry-form" onSubmit={submit}>
        <label>Title<input ref={titleField} value={fields.title} onChange={event => setFields({ ...fields, title: event.target.value })} maxLength={120} required disabled={busy} /></label>
        <label>Note<textarea rows={3} value={fields.note} onChange={event => setFields({ ...fields, note: event.target.value })} maxLength={4000} disabled={busy} /></label>
        <label>Link<input type="url" value={fields.url} onChange={event => setFields({ ...fields, url: event.target.value })} maxLength={2048} disabled={busy} placeholder="https://example.com" /></label>
        <div className="entry-actions">
          <button className="button primary" type="submit" disabled={busy}>{editing ? 'Save changes' : 'Save note or link'}</button>
          {editing && <button className="button secondary" type="button" disabled={busy} onClick={resetForm}>Cancel edit</button>}
        </div>
        {busy && <p role="status">Syncing with your account…</p>}
        {message && <p role="status">{message}</p>}
        {error && <p className="account-error" role="alert">{error}</p>}
      </form>
    </section>

    <section className="saved-note-list" aria-labelledby="personal-notes-heading">
      <h2 id="personal-notes-heading">My notes and links</h2>
      {progress.savedItems.length ? <div className="card-grid">{progress.savedItems.map(item => {
        const url = webLink(item.url)
        return <article className="panel standalone saved-note" key={item.id}>
          <h3>{item.title}</h3>
          {item.note && <p className="saved-note-text">{item.note}</p>}
          {url && <a className="saved-note-link" href={url} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" />{new URL(url).hostname}</a>}
          <div className="entry-actions">
            {confirmingRemoval === item.id ? <>
              <button className="button secondary" type="button" disabled={busy} onClick={() => void remove(item.id)}>Delete item</button>
              <button className="button secondary" type="button" disabled={busy} onClick={() => setConfirmingRemoval(undefined)}>Cancel</button>
            </> : <>
              <button className="button secondary" type="button" disabled={busy} onClick={() => edit(item)}>Edit</button>
              <button className="button secondary" type="button" onClick={() => share({ kind: 'note', title: item.title, text: item.note, url })}><Share2 size={16} aria-hidden="true" /> Share</button>
              <button className="button secondary" type="button" disabled={busy} onClick={() => setConfirmingRemoval(item.id)}>Remove</button>
            </>}
          </div>
        </article>
      })}</div> : <p className="muted">No personal notes or links saved yet.</p>}
    </section>

    {!!bookmarks.length && <section className="saved-note-list" aria-labelledby="quiz-notes-heading">
      <h2 id="quiz-notes-heading">Saved quiz notes</h2>
      <div className="card-grid">{bookmarks.map(({ unit, question }) => {
        const id = `${unit.id}/${question.id}`
        return <article className="panel standalone saved-note" key={id}>
          <Badge kind="trap" /><h3>{question.prompt}</h3><p>{question.trap}</p><p className="source-note">{unit.title} · p. {question.page}</p>
          <div className="entry-actions">
            <button type="button" className="button secondary" onClick={() => share({ kind: 'note', title: question.prompt.slice(0, 120), text: question.trap })}><Share2 size={16} aria-hidden="true" /> Share</button>
            <button type="button" className="button secondary" onClick={() => toggleBookmark(id)}>Remove quiz note</button>
          </div>
        </article>
      })}</div>
    </section>}
  </>
}
