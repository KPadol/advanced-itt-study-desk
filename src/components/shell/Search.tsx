import { useEffect, useRef, useState } from 'react'
import { BookOpen, Search as SearchIcon, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { unitPath, units } from '../../data/syllabus-registry'

const entries = [{ url: '/python-lab', title: 'Python playground', label: 'Practice lab', terms: 'code workpaper audit challenges' },
  { url: '/duel', title: 'Study Duel', label: 'Study games', terms: 'multiplayer game quiz partner' },
  ...units.flatMap(unit => {
  const base = unitPath(unit)
  const module = `Module ${unit.moduleId} · Unit ${unit.number}`
  return [
    { url: base, title: unit.title, label: module, terms: [...unit.keywords, unit.description].join(' ') },
    ...((unit.content?.chapters ?? []).map(chapter => ({
      url: `${base}?chapter=${chapter.id}`, title: chapter.title, label: `${module} · Chapter ${chapter.id}`,
      terms: [chapter.summary, ...chapter.blocks.flatMap(block => [block.title, ...block.points]), ...chapter.lab.groups.flatMap(group => group.items.map(item => item.label))].join(' '),
    }))),
  ]
})]

export function Search({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const results = entries.filter(entry => words.every(word => `${entry.title} ${entry.terms}`.toLowerCase().includes(word))).slice(0, 10)

  useEffect(() => {
    if (open) {
      dialog.current?.showModal()
      input.current?.focus()
    } else {
      dialog.current?.close()
      setQuery('')
    }
  }, [open])

  return <dialog ref={dialog} className="search-dialog" aria-label="Search the syllabus" onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="search-body">
      <div className="search-field"><SearchIcon size={20} aria-hidden="true" /><input ref={input} type="search" aria-label="Search topics and units" placeholder="Search topics and units…" value={query} onChange={event => setQuery(event.target.value)} /><button className="icon-button" onClick={onClose} aria-label="Close search"><X size={18} /></button></div>
      <div className="search-results"><p className="eyebrow" aria-live="polite">{words.length ? `${results.length} results` : 'Browse the syllabus'}</p>
        {results.map(entry => <Link key={entry.url} to={entry.url} onClick={onClose}><BookOpen size={17} aria-hidden="true" /><span><strong>{entry.title}</strong><small>{entry.label}</small></span></Link>)}
        {!results.length && <p className="muted">No matching topics. Try a unit name or a term like FAIS.</p>}
      </div>
    </div>
  </dialog>
}
