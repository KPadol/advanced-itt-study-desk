import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { BookOpen, CalendarDays, Check, ChevronRight, ClipboardList, CodeXml, FileText, Gamepad2, Layers3, LockKeyhole, NotebookPen, Share2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { chapterKey, liveUnits, modules, unitPath, units } from '../data/syllabus-registry'
import type { Unit } from '../data/types'
import { unitIcons } from '../components/ui/StudyUI'
import { useProgress } from './progress'
import { TrainingBuddy } from './TrainingBuddy'
import { useSharing } from './sharing'

const trainingDays = Array.from({ length: 15 }, (_, index) => index + 1)

function DayGrid() {
  const { progress, toggleDay } = useProgress()
  const { share } = useSharing()
  const [entryDay, setEntryDay] = useState<number>()
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const entryDone = entryDay !== undefined && progress.days.includes(entryDay)
  const current = trainingDays.find(day => !progress.days.includes(day))

  useLayoutEffect(() => {
    if (entryDay !== undefined) dialog.current?.showModal()
  }, [entryDay])

  return <>
    <div className="day-grid" aria-label="Training days">
      {trainingDays.map(day => {
        const done = progress.days.includes(day)
        const hasEntry = Boolean(progress.dayBook[day])
        return <button type="button" key={day} className={done ? 'is-done' : day === current ? 'is-current' : ''}
          aria-label={`Day ${day}${done && hasEntry ? ', complete' : ''}${day === current ? ', next training day' : ''}${hasEntry ? ', view day-book entry' : ''}`}
          aria-pressed={hasEntry ? undefined : done}
          aria-haspopup={hasEntry ? 'dialog' : undefined}
          onClick={() => {
            if (hasEntry) {
              setEntryDay(day)
            } else {
              toggleDay(day)
            }
          }}>
          {done && <Check size={12} aria-hidden="true" />}{String(day).padStart(2, '0')}{hasEntry && <NotebookPen size={12} aria-hidden="true" />}
        </button>
      })}
    </div>
    <div className="day-caption" aria-live="polite"><span>{progress.days.length} of 15 days complete</span><span>{progress.days.length === 15 ? 'Complete' : `Day ${current} is next`}</span></div>
    <progress className="progress-line" value={progress.days.length} max={15} aria-label="Training days completed" />
    <dialog className="day-entry-dialog" ref={dialog} aria-labelledby={title}
      onClose={() => setEntryDay(undefined)}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      {entryDay !== undefined && <div className="day-entry-card">
        <header>
          <div><p className="eyebrow">Day book</p><h2 id={title}>Day {entryDay}</h2></div>
          <button type="button" className="icon-button" aria-label="Close day-book entry" onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button>
        </header>
        <p className="day-entry-text">{progress.dayBook[entryDay] || 'No saved entry for this day.'}</p>
        <div className="entry-actions">
          <button type="button" className="button secondary" aria-pressed={entryDone} onClick={() => toggleDay(entryDay)}>
            <Check size={16} aria-hidden="true" />{entryDone ? 'Undo completion' : 'Mark day complete'}
          </button>
          {progress.dayBook[entryDay] && <button type="button" className="button secondary" onClick={() => share({
            kind: 'day-book', title: `Training day ${entryDay}`, text: progress.dayBook[entryDay],
          })}><Share2 size={16} aria-hidden="true" /> Share entry</button>}
        </div>
      </div>}
    </dialog>
  </>
}

function UnitCard({ unit }: { unit: Unit }) {
  const { progress } = useProgress()
  const Icon = unitIcons[unit.icon]
  const chapters = unit.content?.chapters ?? []
  const completed = chapters.filter(chapter => progress.chapters.includes(chapterKey(unit, chapter.id))).length
  return <Link className={`unit-card${unit.content ? ' unit-available' : ''}`} to={unitPath(unit)}>
    <span className={`unit-icon icon-${unit.icon}`}><Icon size={21} strokeWidth={1.75} aria-hidden="true" /></span>
    <span className="unit-text"><span className="eyebrow">Unit {String(unit.number).padStart(2, '0')}</span><strong>{unit.title}</strong><small>{unit.content ? `${chapters.length} chapters · ${completed} complete` : unit.description}</small></span>
    {unit.content ? <span className="unit-state ready"><span />{completed === chapters.length ? 'Complete' : 'Open unit'}</span> : <span className="unit-state"><LockKeyhole size={13} aria-hidden="true" />In queue</span>}
    <ChevronRight className="unit-chevron" size={17} aria-hidden="true" />
  </Link>
}

function ModuleList() {
  const [activeModule, setActiveModule] = useState('1')
  const module = modules.find(item => item.id === activeModule)!
  const moduleUnits = units.filter(unit => unit.moduleId === activeModule)
  return <section className="panel module-panel" aria-labelledby="modules-title">
    <div className="panel-heading"><div><p className="eyebrow"><Layers3 size={14} aria-hidden="true" /> Syllabus</p><h2 id="modules-title">Module library</h2></div></div>
    <div className="segmented" aria-label="Select module">{modules.map(item => <button type="button" aria-pressed={item.id === activeModule} key={item.id} onClick={() => setActiveModule(item.id)}>Module {item.id}</button>)}</div>
    <div className="module-label"><h3>{module.title}</h3><span>{moduleUnits.length} units</span></div>
    <div className="unit-list">{moduleUnits.map(unit => <UnitCard key={unit.id} unit={unit} />)}</div>
  </section>
}

export function Dashboard() {
  const { progress } = useProgress()
  const unit = liveUnits.find(item => item.id === progress.recent?.unitId) ?? liveUnits[0]
  const chapter = unit?.content?.chapters.find(item => item.id === progress.recent?.chapterId)
  const path = unit ? unitPath(unit) : '/syllabus'
  const totalChapters = liveUnits.reduce((count, item) => count + (item.content?.chapters.length ?? 0), 0)
  const reviewed = liveUnits.reduce((count, item) => count + (item.content?.chapters.filter(ch => progress.chapters.includes(chapterKey(item, ch.id))).length ?? 0), 0)

  return <>
    <motion.header className="masthead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .22 }}>
      <div className="masthead-grid">
        <div>
          <p className="mast-eyebrow">CA Final · ICAI AICITSS · 15-day intensive</p>
          <h1><span>Advanced ITT</span><em>Study Desk</em></h1>
          <p className="mast-sub">Chapter summaries, hands-on labs and exam practice for the Advanced Information Technology Training.</p>
          <div className="mast-actions">
            <Link className="button primary" to={chapter ? `${path}?chapter=${chapter.id}` : path}><BookOpen size={16} aria-hidden="true" />{chapter ? 'Resume study' : unit ? 'Start studying' : 'Browse syllabus'}</Link>
            <Link className="button secondary" to="/syllabus"><Layers3 size={16} aria-hidden="true" />Browse syllabus</Link>
          </div>
        </div>
        <div className="mast-spec" aria-label="Study desk at a glance">
          <div><span>Units</span><b>{String(liveUnits.length).padStart(2, '0')}</b></div>
          <div><span>Chapters reviewed</span><b>{reviewed}<small> / {totalChapters}</small></b></div>
          <div><span>MCQ attempts</span><b>{progress.attempts.length}</b></div>
          <div><span>Saved items</span><b>{progress.bookmarks.length + progress.savedItems.length}</b></div>
        </div>
      </div>
      <p className="mast-credit">Aligned to <strong>ICAI Modules 1 &amp; 2</strong> · Chapter summaries, printable cheat sheets, guided labs and a full-syllabus mock exam.</p>
    </motion.header>
    <div className="dashboard-grid"><ModuleList /><aside className="dashboard-side" aria-label="Study tools">
      <section className="panel days-panel"><div className="panel-heading"><div><p className="eyebrow"><CalendarDays size={14} aria-hidden="true" /> Training tracker</p><h2>15-day journey</h2></div></div><p className="muted panel-copy">Select a day to mark it complete or open its saved entry.</p><DayGrid /></section>
      <section className="panel shortcuts"><div className="panel-heading"><div><h2>Practice tools</h2></div></div>
        {unit && <Link to={`${path}/cheat-sheet`}><span className="shortcut-icon"><FileText size={18} aria-hidden="true" /></span><span><strong>Unit cheat sheets</strong><small>Printable notes for every chapter</small></span><ChevronRight size={15} aria-hidden="true" /></Link>}
        <Link to="/mcq-arena"><span className="shortcut-icon quiz-icon"><ClipboardList size={18} aria-hidden="true" /></span><span><strong>MCQ Arena</strong><small>Browse questions from every unit</small></span><ChevronRight size={15} aria-hidden="true" /></Link>
        <Link to="/python-lab"><span className="shortcut-icon quiz-icon"><CodeXml size={18} aria-hidden="true" /></span><span><strong>Python playground</strong><small>Run code and solve audit challenges</small></span><ChevronRight size={15} aria-hidden="true" /></Link>
        <Link to="/duel"><span className="shortcut-icon"><Gamepad2 size={18} aria-hidden="true" /></span><span><strong>Study Duel</strong><small>Play a classmate in five questions</small></span><ChevronRight size={15} aria-hidden="true" /></Link>
      </section>
    </aside></div>
  </>
}

export function Syllabus() {
  return <><header className="page-heading"><p className="eyebrow">ICAI AICITSS</p><h1>Syllabus</h1></header><ModuleList /></>
}

export function TrainingTracker() {
  return <>
    <header className="page-heading"><p className="eyebrow">Training tracker</p><h1>Your 15-day journey</h1><p className="muted">Mark completed days and record what you worked on.</p></header>
    <section className="panel standalone tracker-page"><DayGrid /></section>
    <DayBook />
    <TrainingBuddy days={trainingDays} />
  </>
}
type DayBookStatus = 'saving' | 'saved' | 'removed' | 'failed'

function DayBook() {
  const { progress, saveDayBook } = useProgress()
  const { share } = useSharing()
  const [selectedDay, setSelectedDay] = useState<number>()
  const [drafts, setDrafts] = useState<Partial<Record<number, string>>>({})
  const [statuses, setStatuses] = useState<Partial<Record<number, DayBookStatus>>>({})
  const day = selectedDay ?? trainingDays.find(number => !progress.days.includes(number)) ?? trainingDays.length
  const entry = progress.dayBook[day] ?? ''
  const text = drafts[day] ?? entry
  const status = statuses[day]
  const saving = status === 'saving'
  const changed = text.trim() !== entry || status === 'failed'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!changed || saving) return
    const content = text.trim()
    setStatuses(current => ({ ...current, [day]: 'saving' }))
    try {
      await saveDayBook(day, content)
      setDrafts(current => ({ ...current, [day]: undefined }))
      setStatuses(current => ({ ...current, [day]: content ? 'saved' : 'removed' }))
    } catch {
      setStatuses(current => ({ ...current, [day]: 'failed' }))
    }
  }

  return <section className="panel standalone day-book" aria-labelledby="day-book-heading">
    <h2 id="day-book-heading">Day book</h2>
    <p className="muted">Keep a private record of what you did each day.</p>
    <form className="study-entry-form" onSubmit={submit}>
      <label className="day-book-select">Training day
        <select value={day} onChange={event => setSelectedDay(Number(event.target.value))}>
          {trainingDays.map(number => <option key={number} value={number}>Day {number}{progress.dayBook[number] ? ' · Entry saved' : ''}</option>)}
        </select>
      </label>
      <label>What did you do on Day {day}?
        <textarea rows={5} value={text} maxLength={4000} disabled={saving} placeholder="Topics covered, labs practised, and questions to revisit"
          onChange={event => {
            const value = event.target.value
            setSelectedDay(day)
            setDrafts(current => ({ ...current, [day]: value }))
            setStatuses(current => ({ ...current, [day]: undefined }))
          }} />
      </label>
      <div className="entry-actions">
        <button className="button primary" type="submit" disabled={!changed || saving}>
          {saving ? 'Saving…' : !text.trim() && entry ? 'Remove entry' : 'Save entry'}
        </button>
        {entry && <button type="button" className="button secondary" onClick={() => share({ kind: 'day-book', title: `Training day ${day}`, text: entry })}>
          <Share2 size={16} aria-hidden="true" /> Share saved entry
        </button>}
        {status === 'saved' && <span role="status">Entry saved to your account.</span>}
        {status === 'removed' && <span role="status">Entry removed.</span>}
        {status === 'failed' && <span className="account-error" role="alert">Couldn’t save this change. Try again.</span>}
      </div>
    </form>
  </section>
}
