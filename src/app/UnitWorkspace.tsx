import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, Check, ClipboardList, ExternalLink, FlaskConical, Layers3, Zap } from 'lucide-react'
import { Link, NavLink, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { chapterKey, getUnit, unitPath } from '../data/syllabus-registry'
import type { Chapter, Unit, UnitContent } from '../data/types'
import { Badge, unitIcons } from '../components/ui/StudyUI'
import { FraudModel, InvestigationWorkpaper, RatioWorkpaper, TopicLab } from '../components/interactive/Labs'
import { Quiz } from '../components/interactive/Quiz'
import { useProgress } from './progress'
import { pageLink } from '../data/book-sources'
import { ChapterTool } from '../components/interactive/ChapterTools'

const studyModes = [
  { name: 'Interactive Lab', path: '', icon: FlaskConical },
  { name: 'Rapid Revision', path: '/rapid-revision', icon: Zap },
  { name: 'MCQ Arena', path: '/mcq-arena', icon: ClipboardList },
]

export function UnitWorkspace() {
  const { moduleId, unitId, mode } = useParams()
  const unit = getUnit(moduleId, unitId)
  if (!unit || (mode && !studyModes.some(item => item.path === `/${mode}`))) return <section className="panel standalone"><h1>Unit unavailable</h1><Link to="/syllabus" className="button primary">Browse syllabus</Link></section>
  if (!unit.content) return <><Link to="/syllabus" className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Syllabus</Link><header className="page-heading"><p className="eyebrow">Module {unit.moduleId} · Unit {unit.number}</p><h1>{unit.title}</h1><p className="muted">{unit.description}</p></header><section className="panel standalone"><h2>Unit in queue</h2><p className="muted">The interactive lessons and questions for this unit are pending.</p></section></>
  return <ActiveUnit key={unit.id} unit={unit} content={unit.content} mode={mode} />
}

function ActiveUnit({ unit, content, mode }: { unit: Unit; content: UnitContent; mode?: string }) {
  const [params] = useSearchParams()
  const { progress, setRecent, toggleChapter } = useProgress()
  const base = unitPath(unit)
  const chapter = content.chapters.find(item => item.id === params.get('chapter')) ?? content.chapters[0]
  const key = chapterKey(unit, chapter.id)
  const done = progress.chapters.includes(key)
  const complete = content.chapters.filter(item => progress.chapters.includes(chapterKey(unit, item.id))).length
  const Icon = unitIcons[unit.icon]
  const query = params.has('chapter') ? `?chapter=${encodeURIComponent(chapter.id)}` : ''

  useEffect(() => { if (!mode) setRecent(unit.id, chapter.id) }, [mode, unit.id, chapter.id, setRecent])

  return <>
    <Link to="/syllabus" className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Syllabus</Link>
    <header className={`unit-header unit-theme-${unit.icon}`}><div><p className="eyebrow">Module {unit.moduleId} · Unit {unit.number}</p><h1>{unit.title}</h1><p>{unit.description}</p></div><div className="unit-header-icon"><Icon size={44} strokeWidth={1.15} aria-hidden="true" /></div></header>
    <nav className="study-modes" aria-label="Learning mode">{studyModes.map(({ name, path, icon: ModeIcon }) => <NavLink key={path} end to={`${base}${path}${query}`}><ModeIcon size={18} aria-hidden="true" />{name}</NavLink>)}</nav>
    {mode === 'mcq-arena' ? <Quiz key={query} unitId={unit.id} content={content} initialChapter={params.has('chapter') ? chapter.id : 'all'} /> : mode === 'rapid-revision' ? <Revision content={content} /> :
      <div className="workspace-grid">
        <aside className="panel chapter-nav"><div className="chapter-nav-title"><Layers3 size={16} aria-hidden="true" /> Chapters <span>{complete}/{content.chapters.length}</span></div><progress className="progress-line" aria-label="Unit chapters reviewed" value={complete} max={content.chapters.length} /><nav aria-label="Chapters">{content.chapters.map(item => <Link key={item.id} to={`${base}?chapter=${item.id}`} aria-current={item.id === chapter.id ? 'page' : undefined}><span className="chapter-number">{item.id.padStart(2, '0')}</span>{item.shortTitle}{progress.chapters.includes(chapterKey(unit, item.id)) && <Check size={15} aria-label="Reviewed" />}</Link>)}</nav></aside>
        <motion.div key={chapter.id} className="chapter-content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .18 }}>
          <section className="panel standalone chapter-intro"><p className="eyebrow">Chapter {chapter.id} · pp. {chapter.pages}</p><h2>{chapter.title}</h2><p>{chapter.summary}</p><div className="chapter-actions"><button type="button" className={`button ${done ? 'secondary' : 'primary'}`} aria-pressed={done} onClick={() => toggleChapter(key)}><Check size={17} aria-hidden="true" />{done ? 'Reviewed' : 'Mark as reviewed'}</button><a className="button secondary" href={pageLink(content.sourceUrl, content.sourcePageOffset ?? 0, chapter.pages)} target="_blank" rel="noreferrer"><ExternalLink size={15} aria-hidden="true" /> Open ICAI PDF</a></div></section>
          {unit.id === 'forensic-accounting' && chapter.id === '1' && <InvestigationWorkpaper />}
          {unit.id === 'forensic-accounting' && chapter.id === '5' && <FraudModel />}
          <ChapterTool unitId={unit.id} chapterId={chapter.id} />
          <TopicLab lab={chapter.lab} />
          {unit.id === 'forensic-accounting' && chapter.id === '4' && <RatioWorkpaper />}
          <section className="study-blocks" aria-label="Study notes">{chapter.blocks.map((block, index) => <details className="panel study-block" key={block.title} open={index < 2}><summary><Badge kind={block.kind} /><strong>{block.title}</strong></summary><ul>{block.points.map(point => <li key={point}>{point}</li>)}</ul><p className="source-note"><a href={pageLink(content.sourceUrl, content.sourcePageOffset ?? 0, block.page)} target="_blank" rel="noreferrer">ICAI · pp. {block.page}</a></p></details>)}</section>
          {chapter.prompts?.length ? <details className="panel study-block descriptive"><summary><Badge kind="workflow" /><strong>Textbook descriptive questions</strong></summary><ol>{chapter.prompts.map(prompt => <li key={prompt}>{prompt}</li>)}</ol></details> : null}
          <Link to={`${base}/mcq-arena?chapter=${chapter.id}`} className="button primary"><ClipboardList size={17} aria-hidden="true" /> Practise this chapter</Link>
        </motion.div>
      </div>}
    <footer className="unit-source"><BookOpen size={17} aria-hidden="true" /><a href={content.sourceUrl} target="_blank" rel="noreferrer">{content.sourceLabel}</a></footer>
  </>
}

function Flashcard({ question, answer, page }: { question: string; answer: string; page: string }) {
  const [flipped, setFlipped] = useState(false)
  return <button className="flashcard" type="button" aria-expanded={flipped} onClick={() => setFlipped(!flipped)}><span className="eyebrow">{flipped ? `Answer · pp. ${page}` : 'Reveal answer'}</span><strong>{question}</strong>{flipped && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{answer}</motion.span>}</button>
}

function Revision({ content }: { content: UnitContent }) {
  return <section className="revision"><div className="page-heading"><p className="eyebrow">Exam-eve review</p><h2>Rapid revision</h2><p className="muted">Scan the key rules, then test recall with the flashcards.</p></div>
    <div className="revision-matrix panel standalone table-scroll"><table><caption className="sr-only">Key rules by chapter</caption><thead><tr><th scope="col">Chapter</th><th scope="col">Memory hook</th></tr></thead><tbody>{content.chapters.map((chapter: Chapter) => <tr key={chapter.id}><th scope="row">{chapter.id}. {chapter.shortTitle}</th><td>{chapter.memoryHook ?? chapter.blocks[0].points[0]}</td></tr>)}</tbody></table></div>
    <div className="card-grid">{content.chapters.flatMap(chapter => content.questions.filter(question => question.chapterId === chapter.id && question.source === 'practice').slice(0, 2)).map(question => <Flashcard key={question.id} question={question.prompt} answer={question.options[question.answer]} page={question.page} />)}</div>
  </section>
}
