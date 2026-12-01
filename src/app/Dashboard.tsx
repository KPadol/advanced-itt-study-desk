import { useState } from 'react'
import { Bookmark, BookOpen, CalendarDays, Check, ChevronRight, ClipboardList, CodeXml, FlaskConical, Gamepad2, Layers3, LockKeyhole, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { chapterKey, liveUnits, modules, unitPath, units } from '../data/syllabus-registry'
import type { Unit } from '../data/types'
import { Badge, unitIcons } from '../components/ui/StudyUI'
import { useProgress } from './progress'
import { trainingPlan } from '../data/training-plan'

function DayGrid() {
  const { progress, toggleDay } = useProgress()
  const current = Array.from({ length: 15 }, (_, index) => index + 1).find(day => !progress.days.includes(day))
  return <>
    <div className="day-grid" aria-label="Training days">
      {Array.from({ length: 15 }, (_, index) => {
        const day = index + 1
        const done = progress.days.includes(day)
        return <button type="button" key={day} className={done ? 'is-done' : day === current ? 'is-current' : ''} aria-label={`Day ${day}${day === current ? ', next training day' : ''}`} aria-pressed={done} onClick={() => toggleDay(day)}>{done && <Check size={12} aria-hidden="true" />}{String(day).padStart(2, '0')}</button>
      })}
    </div>
    <div className="day-caption" aria-live="polite"><span>{progress.days.length} of 15 days complete</span><span>{progress.days.length === 15 ? 'Complete' : `Day ${current} is next`}</span></div>
    <progress className="progress-line" value={progress.days.length} max={15} aria-label="Training days completed" />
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
    <motion.section className="hero" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .22 }}>
      <div className="hero-art" aria-hidden="true" />
      <div className="hero-copy"><p className="eyebrow hero-kicker"><span /> CA FINAL / ICAI AICITSS</p><h1>Advanced ITT<br /><em>Study Desk</em></h1><p className="hero-description">Work through hands-on labs, revisit key rules and practise for the Advanced ITT exam.</p><Link className="button hero-button" to={chapter ? `${path}?chapter=${chapter.id}` : path}><FlaskConical size={17} aria-hidden="true" />{chapter ? 'Resume study' : unit ? 'Start studying' : 'Browse syllabus'}</Link></div>
    </motion.section>
    <div className="stat-strip" aria-label="Study progress">
      <div><span className="stat-icon"><BookOpen size={18} aria-hidden="true" /></span><span><strong>{reviewed}<small> / {totalChapters}</small></strong><span>Chapters reviewed</span></span></div>
      <div><span className="stat-icon"><ClipboardList size={18} aria-hidden="true" /></span><span><strong>{progress.attempts.length}</strong><span>MCQ attempts</span></span></div>
      <div><span className="stat-icon"><Bookmark size={18} aria-hidden="true" /></span><span><strong>{progress.bookmarks.length}</strong><span>Saved exam traps</span></span></div>
    </div>
    <div className="dashboard-grid"><ModuleList /><aside className="dashboard-side" aria-label="Study tools">
      <section className="panel days-panel"><div className="panel-heading"><div><p className="eyebrow"><CalendarDays size={14} aria-hidden="true" /> Training tracker</p><h2>15-day journey</h2></div></div><p className="muted panel-copy">Select a day to mark it complete.</p><DayGrid /></section>
      <section className="panel shortcuts"><div className="panel-heading"><div><h2>Practice tools</h2></div></div>
        {unit && <><Link to={`${path}/rapid-revision`}><span className="shortcut-icon"><Zap size={18} aria-hidden="true" /></span><span><strong>Rapid revision</strong><small>Memory hooks and flashcards</small></span><ChevronRight size={15} aria-hidden="true" /></Link><Link to={`${path}/mcq-arena`}><span className="shortcut-icon quiz-icon"><ClipboardList size={18} aria-hidden="true" /></span><span><strong>MCQ practice</strong><small>Textbook questions and timed drills</small></span><ChevronRight size={15} aria-hidden="true" /></Link></>}
        <Link to="/python-lab"><span className="shortcut-icon quiz-icon"><CodeXml size={18} aria-hidden="true" /></span><span><strong>Python playground</strong><small>Run code and solve audit challenges</small></span><ChevronRight size={15} aria-hidden="true" /></Link>
        <Link to="/duel"><span className="shortcut-icon"><Gamepad2 size={18} aria-hidden="true" /></span><span><strong>Study Duel</strong><small>Play a classmate in five questions</small></span><ChevronRight size={15} aria-hidden="true" /></Link>
        <Link to="/mock-exam"><span className="shortcut-icon quiz-icon"><ClipboardList size={18} aria-hidden="true" /></span><span><strong>Full-syllabus mock exam</strong><small>100 questions across both modules</small></span><ChevronRight size={15} aria-hidden="true" /></Link>
      </section>
    </aside></div>
  </>
}

export function Syllabus() {
  return <><header className="page-heading"><p className="eyebrow">ICAI AICITSS</p><h1>Syllabus</h1></header><ModuleList /></>
}

export function TrainingTracker() {
  const { progress } = useProgress()
  return <><header className="page-heading"><p className="eyebrow">Training tracker</p><h1>Your 15-day journey</h1><p className="muted">Select a day to mark it complete. Select it again to undo.</p></header><section className="panel standalone tracker-page"><DayGrid /></section>
    <section className="panel standalone training-plan"><h2>Suggested study plan</h2><ol>{trainingPlan.map(([title, unitId, chapter, description], index) => {
      const unit = units.find(item => item.id === unitId)
      return <li key={title}><span className="plan-day">{progress.days.includes(index + 1) && <Check size={13} aria-label="Complete" />}{String(index + 1).padStart(2, '0')}</span><div><Link to={unit ? `${unitPath(unit)}?chapter=${chapter}` : '/mock-exam'}>{title}</Link><p className="muted">{description}</p></div></li>
    })}</ol></section>
  </>
}

export function Bookmarks() {
  const { progress, toggleBookmark } = useProgress()
  const bookmarks = liveUnits.flatMap(unit => (unit.content?.questions ?? []).filter(question => question.trap && progress.bookmarks.includes(`${unit.id}/${question.id}`)).map(question => ({ unit, question })))
  return <><header className="page-heading"><p className="eyebrow">Exam prep</p><h1>Saved exam traps</h1></header>
    {bookmarks.length ? <div className="card-grid">{bookmarks.map(({ unit, question }) => <article className="panel standalone" key={`${unit.id}/${question.id}`}><Badge kind="trap" /><h2>{question.prompt}</h2><p>{question.trap}</p><p className="source-note">{unit.title} · p. {question.page}</p><button type="button" className="button secondary" onClick={() => toggleBookmark(`${unit.id}/${question.id}`)}>Remove bookmark</button></article>)}</div> : <section className="panel standalone"><Bookmark size={24} aria-hidden="true" /><h2>No saved traps yet</h2><p className="muted">Bookmark an exam trap after answering a question to revisit it here.</p>{liveUnits[0] && <Link className="button primary" to={`${unitPath(liveUnits[0])}/mcq-arena`}>Open MCQ arena</Link>}</section>}
  </>
}

export function ScoreHistory() {
  const { progress } = useProgress()
  return <><header className="page-heading"><p className="eyebrow">Exam prep</p><h1>MCQ history</h1></header><section className="panel standalone">
    {progress.attempts.length ? <div className="table-scroll"><table><caption className="sr-only">Completed MCQ attempts</caption><thead><tr><th scope="col">Date</th><th scope="col">Unit</th><th scope="col">Mode</th><th scope="col">Score</th></tr></thead><tbody>{progress.attempts.map(attempt => <tr key={attempt.id}><td>{new Date(attempt.date).toLocaleDateString('en-IN')}</td><td>{attempt.unitId === 'full-syllabus' ? 'Full syllabus' : units.find(unit => unit.id === attempt.unitId)?.title ?? attempt.unitId}</td><td className="capitalize">{attempt.mode}</td><td className="mono">{attempt.correct} / {attempt.total}</td></tr>)}</tbody></table></div> : <><ClipboardList size={24} aria-hidden="true" /><h2>No completed attempts</h2><p className="muted">Finish a quiz to record your score here.</p>{liveUnits[0] && <Link to={`${unitPath(liveUnits[0])}/mcq-arena`} className="button primary">Open MCQ arena</Link>}</>}
  </section></>
}
