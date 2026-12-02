import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, Check, ClipboardList, Clock3, ExternalLink, FileText, FlaskConical, Layers3, Printer } from 'lucide-react'
import { Link, Navigate, NavLink, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { chapterKey, getUnit, unitOpeningPage, unitPath } from '../data/syllabus-registry'
import type { Chapter, Unit, UnitContent } from '../data/types'
import { getChapterStudy } from '../data/chapter-study'
import type { CardVisual, ChapterStudy } from '../data/chapter-study'
import { unitIcons } from '../components/ui/StudyUI'
import { FraudModel, InvestigationWorkpaper, RatioWorkpaper, TopicLab } from '../components/interactive/Labs'
import { Quiz } from '../components/interactive/Quiz'
import { useProgress } from './progress'
import { pageLink } from '../data/book-sources'
import { ChapterTool } from '../components/interactive/ChapterTools'

const studyModes = [
  { name: 'Chapter Summary', path: '', icon: BookOpen },
  { name: 'Cheat Sheet', path: '/cheat-sheet', icon: FileText },
  { name: 'MCQ Arena', path: '/mcq-arena', icon: ClipboardList },
]

export function UnitWorkspace() {
  const { moduleId, unitId, mode } = useParams()
  const { search } = useLocation()
  const unit = getUnit(moduleId, unitId)
  if (unit && mode === 'rapid-revision') return <Navigate to={unitPath(unit) + '/cheat-sheet' + search} replace />
  if (!unit || (mode && !studyModes.some(item => item.path === `/${mode}`))) return <section className="panel standalone"><h1>Unit unavailable</h1><Link to="/syllabus" className="button primary">Browse syllabus</Link></section>
  if (!unit.content) return <><Link to="/syllabus" className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Syllabus</Link><header className="page-heading"><p className="eyebrow">Module {unit.moduleId} · Unit {unit.number}</p><h1>{unit.title}</h1><p className="muted">{unit.description}</p></header><section className="panel standalone"><h2>Unit in queue</h2><p className="muted">The lessons and questions for this unit are pending.</p></section></>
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
  const sheet = mode === 'cheat-sheet'
  const study = getChapterStudy(unit.id, chapter.id)
  const sourceLink = (page: number | string) => pageLink(content.sourceUrl, content.sourcePageOffset ?? 0, page)
  const chapterUrl = sourceLink(chapter.pages)
  const startsAt = sourceLink(unitOpeningPage(unit))

  useEffect(() => { if (mode !== 'mcq-arena') setRecent(unit.id, chapter.id) }, [mode, unit.id, chapter.id, setRecent])

  return <div className={sheet && study ? 'unit-workspace is-printable' : 'unit-workspace'}>
    <Link to="/syllabus" className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Syllabus</Link>
    <header className={`unit-header unit-theme-${unit.icon}`}>
      <div><p className="eyebrow">Module {unit.moduleId} · Unit {unit.number}</p><h1>{unit.title}</h1></div>
      <a className="unit-pdf" href={startsAt} target="_blank" rel="noreferrer"><Icon size={18} aria-hidden="true" /> Unit in ICAI PDF <ExternalLink size={13} aria-hidden="true" /></a>
    </header>
    <nav className="study-modes" aria-label="Learning mode">{studyModes.map(({ name, path, icon: ModeIcon }) => <NavLink key={path} end to={`${base}${path}${query}`}><ModeIcon size={18} aria-hidden="true" />{name}</NavLink>)}</nav>
    {mode === 'mcq-arena' ? <Quiz key={query} unitId={unit.id} content={content} initialChapter={params.has('chapter') ? chapter.id : 'all'} /> :
      <div className="workspace-grid">
        <aside className="panel chapter-nav">
          <div className="chapter-nav-title"><Layers3 size={16} aria-hidden="true" /> Chapters <span>{complete}/{content.chapters.length}</span></div>
          <progress className="progress-line" aria-label="Unit chapters reviewed" value={complete} max={content.chapters.length} />
          <nav aria-label="Chapters">{content.chapters.map(item => <Link key={item.id} to={`${base}${sheet ? '/cheat-sheet' : ''}?chapter=${item.id}`} aria-current={item.id === chapter.id ? 'page' : undefined}><span className="chapter-number">{item.id.padStart(2, '0')}</span>{item.shortTitle}{progress.chapters.includes(chapterKey(unit, item.id)) && <Check size={15} aria-label="Reviewed" />}</Link>)}</nav>
        </aside>
        <div key={chapter.id} className="chapter-content">
          {sheet ? (study ? <CheatSheet unit={unit} chapter={chapter} study={study} chapterUrl={chapterUrl} /> : <section className="panel standalone"><h2>{chapter.title}</h2><p className="muted">The cheat sheet for this chapter is pending.</p></section>) : <>
            <section className="panel standalone chapter-intro">
              <p className="eyebrow">Chapter {chapter.id} · pp. {chapter.pages}</p>
              <h2>{chapter.title}</h2>
              <p className="chapter-overview">{study?.overview ?? chapter.summary}</p>
              <div className="chapter-actions">
                <button type="button" className={`button ${done ? 'secondary' : 'primary'}`} aria-pressed={done} onClick={() => toggleChapter(key)}><Check size={17} aria-hidden="true" />{done ? 'Reviewed' : 'Mark as reviewed'}</button>
                <a className="button secondary" href={chapterUrl} target="_blank" rel="noreferrer"><ExternalLink size={15} aria-hidden="true" /> Open ICAI PDF</a>
                {study && <span className="reading-time"><Clock3 size={15} aria-hidden="true" />{studyMinutes(study)} min with recall</span>}
              </div>
            </section>
            <section className="chapter-summary-grid" aria-label="Chapter summary">
              {(study?.cards ?? chapter.blocks).map((card, index) => {
                const visuals = study?.visuals?.filter(item => item.cardIndex === index) ?? []
                return <article className={`panel chapter-summary-card${visuals.some(visual => visual.kind === 'table') ? ' summary-table-card' : ''}`} key={card.title}>
                  <header><h3>{card.title}</h3><a className="source-note" href={sourceLink(card.page)} target="_blank" rel="noreferrer" aria-label={`Open ICAI source at page ${card.page}`}>{typeof card.page === 'number' ? 'p.' : 'pp.'} {card.page}</a></header>
                  {(!visuals.length || visuals.some(visual => visual.kind === 'bars')) && <div className="summary-paragraphs">{card.points.map((point, index) => <p key={index}>{point}</p>)}</div>}
                  {visuals.length > 0 && <div className="summary-visuals">{visuals.map(visual => <SummaryVisual key={visual.kind} visual={visual} title={card.title} />)}</div>}
                </article>
              })}
            </section>
            <Practice unitId={unit.id} chapter={chapter} />
            <Link to={`${base}/mcq-arena?chapter=${chapter.id}`} className="button primary"><ClipboardList size={17} aria-hidden="true" /> Practise this chapter</Link>
          </>}
        </div>
      </div>}
  </div>
}

function studyMinutes(study: ChapterStudy) {
  const words = study.cards.flatMap(card => card.points).join(' ').split(/\s+/).length
  return Math.min(10, Math.max(5, Math.ceil(words / 110) + 2))
}

function SummaryVisual({ visual, title }: { visual: CardVisual; title: string }) {
  switch (visual.kind) {
    case 'flow':
      return <ol className="summary-flow">{visual.steps.map((step, index) => <li key={index}><span aria-hidden="true">{index + 1}</span><div><strong>{step.label}</strong><p>{step.detail}</p></div></li>)}</ol>
    case 'table':
      return <div className="summary-table-scroll" tabIndex={0} role="region" aria-label={title}>
        <table>
          <thead><tr>{visual.headers.map((header, index) => <th key={index} scope="col">{header}</th>)}</tr></thead>
          <tbody>{visual.rows.map((row, index) => <tr key={index}>{row.map((cell, column) => column === 0
            ? <th key={column} scope="row">{cell}</th> : <td key={column}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    case 'recall':
      return <div className="summary-recall"><p>{visual.question}</p><details><summary>Show answer</summary><p>{visual.answer}</p></details></div>
    case 'points':
      return <ul className="summary-points">{visual.items.map((item, index) => <li key={index}>{item}</li>)}</ul>
    case 'bars':
      return <figure className="summary-bars">
        <figcaption>{visual.caption}</figcaption>
        <ul>{visual.bars.map(bar => <li key={bar.label}>
          <span>{bar.label}</span><meter min={0} max={100} value={bar.percent} aria-hidden="true" /><strong>{bar.percent}%</strong>
        </li>)}</ul>
      </figure>
  }
}

function CheatSheet({ unit, chapter, study, chapterUrl }: { unit: Unit; chapter: Chapter; study: ChapterStudy; chapterUrl: string }) {
  return <>
    <div className="sheet-actions">
      <a className="button secondary" href={chapterUrl} target="_blank" rel="noreferrer"><ExternalLink size={15} aria-hidden="true" /> Open ICAI PDF</a>
      <button className="button primary" type="button" onClick={() => window.print()}><Printer size={17} aria-hidden="true" /> Print / Save PDF</button>
    </div>
    <article className="cheat-sheet" aria-labelledby="cheat-sheet-title">
      <header className="sheet-heading">
        <p>Module {unit.moduleId} · Unit {unit.number} · Chapter {chapter.id}</p>
        <h2 id="cheat-sheet-title">{chapter.title}</h2>
      </header>
      <div className="sheet-grid">{study.sheet.map(box => <section key={box.title} className="sheet-box">
        <h3>{box.title}</h3>
        <ul>{box.lines.map((line, index) => <li key={index}>{line}</li>)}</ul>
      </section>)}</div>
      <footer><a href={chapterUrl} target="_blank" rel="noreferrer">ICAI Advanced ITT · pp. {chapter.pages}</a></footer>
    </article>
  </>
}

function Practice({ unitId, chapter }: { unitId: string; chapter: Chapter }) {
  const [opened, setOpened] = useState(false)
  return <details className="panel chapter-practice" onToggle={event => { if (event.currentTarget.open) setOpened(true) }}>
    <summary><FlaskConical size={17} aria-hidden="true" /> Hands-on practice</summary>
    {opened && <div className="chapter-practice-content">
      {unitId === 'forensic-accounting' && chapter.id === '1' && <InvestigationWorkpaper />}
      {unitId === 'forensic-accounting' && chapter.id === '5' && <FraudModel />}
      <ChapterTool unitId={unitId} chapterId={chapter.id} />
      <TopicLab lab={chapter.lab} />
      {unitId === 'forensic-accounting' && chapter.id === '4' && <RatioWorkpaper />}
      {chapter.prompts?.length ? <section className="panel study-block descriptive"><h3>Textbook descriptive questions</h3><ol>{chapter.prompts.map(prompt => <li key={prompt}>{prompt}</li>)}</ol></section> : null}
    </div>}
  </details>
}
