import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, Check, ChevronLeft, ChevronRight, ClipboardList, Clock3, ExternalLink, FileText, FlaskConical, Printer } from 'lucide-react'
import { Link, Navigate, NavLink, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { chapterKey, getUnit, unitOpeningPage, unitPath } from '../data/syllabus-registry'
import type { Chapter, Unit, UnitContent } from '../data/types'
import { getChapterStudy } from '../data/chapter-study'
import type { CardVisual, ChapterStudy } from '../data/chapter-study'
import { getPracticeCase } from '../data/chapter-practice'
import { unitIcons } from '../components/ui/StudyUI'
import { FraudModel, InvestigationWorkpaper, RatioWorkpaper, TopicLab } from '../components/interactive/Labs'
import { Quiz } from '../components/interactive/Quiz'
import { useProgress } from './progress'
import { pageLink } from '../data/book-sources'
import { ChapterTool } from '../components/interactive/ChapterTools'
import { ChapterPracticeCase } from '../components/interactive/PracticeCase'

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
  const [params, setParams] = useSearchParams()
  const { progress, setRecent, toggleChapter } = useProgress()
  const base = unitPath(unit)
  const chapterIndex = Math.max(0, content.chapters.findIndex(item => item.id === params.get('chapter')))
  const chapter = content.chapters[chapterIndex]
  const previous = content.chapters[chapterIndex - 1]
  const next = content.chapters[chapterIndex + 1]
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

  useEffect(() => { if (!mode) setRecent(unit.id, chapter.id) }, [mode, unit.id, chapter.id, setRecent])

  function selectChapter(id: string) {
    setParams(current => {
      const updated = new URLSearchParams(current)
      updated.set('chapter', id)
      return updated
    })
  }

  return <div className={sheet ? 'unit-workspace is-printable' : 'unit-workspace'}>
    <Link to="/syllabus" className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Syllabus</Link>
    <header className={`unit-header unit-theme-${unit.icon}`}>
      <div><p className="eyebrow">Module {unit.moduleId} · Unit {unit.number}</p><h1>{unit.title}</h1></div>
      <a className="unit-pdf" href={startsAt} target="_blank" rel="noreferrer"><Icon size={18} aria-hidden="true" /> Unit in ICAI PDF <ExternalLink size={13} aria-hidden="true" /></a>
    </header>
    <nav className="study-modes" aria-label="Learning mode">{studyModes.map(({ name, path, icon: ModeIcon }) => <NavLink key={path} end to={`${base}${path}${query}`}><ModeIcon size={18} aria-hidden="true" />{name}</NavLink>)}</nav>
    {mode === 'mcq-arena' ? <Quiz key={query} unitId={unit.id} content={content} initialChapter={params.has('chapter') ? chapter.id : 'all'} /> :
      sheet ? <UnitCheatSheets unit={unit} chapters={content.chapters} sourceLink={sourceLink} /> : <>
        <nav className="panel chapter-switcher" aria-label="Chapter navigation">
          <label className="chapter-select">
            <span>Chapter</span>
            <select value={chapter.id} onChange={event => selectChapter(event.target.value)}>
              {content.chapters.map(item => <option key={item.id} value={item.id}>{item.id.padStart(2, '0')} · {item.shortTitle}</option>)}
            </select>
          </label>
          <div className="chapter-switcher-arrows">
            <button type="button" className="icon-button" aria-label="Previous chapter" disabled={!previous} onClick={() => previous && selectChapter(previous.id)}><ChevronLeft size={19} aria-hidden="true" /></button>
            <button type="button" className="icon-button" aria-label="Next chapter" disabled={!next} onClick={() => next && selectChapter(next.id)}><ChevronRight size={19} aria-hidden="true" /></button>
          </div>
          <span className="chapter-progress">{complete}/{content.chapters.length} reviewed</span>
        </nav>
        <div key={chapter.id} className="chapter-content">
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
              return <article className="panel chapter-summary-card" key={card.title}>
                <header><h3>{card.title}</h3><a className="source-note" href={sourceLink(card.page)} target="_blank" rel="noreferrer" aria-label={`Open ICAI source at page ${card.page}`}>{typeof card.page === 'number' ? 'p.' : 'pp.'} {card.page}</a></header>
                {(!visuals.length || visuals.some(visual => visual.kind === 'bars')) && <div className="summary-paragraphs">{card.points.map((point, index) => <p key={index}>{point}</p>)}</div>}
                {visuals.length > 0 && <div className="summary-visuals">{visuals.map(visual => <SummaryVisual key={visual.kind} visual={visual} title={card.title} />)}</div>}
              </article>
            })}
          </section>
          <Practice unitId={unit.id} chapter={chapter} sourceLink={sourceLink} />
          <Link to={`${base}/mcq-arena?chapter=${chapter.id}`} className="button primary"><ClipboardList size={17} aria-hidden="true" /> Practise this chapter</Link>
        </div>
      </>}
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

function UnitCheatSheets({ unit, chapters, sourceLink }: { unit: Unit; chapters: Chapter[]; sourceLink: (page: string) => string }) {
  const sheets = chapters.map(chapter => ({ chapter, study: getChapterStudy(unit.id, chapter.id) }))

  return <section className="unit-cheat-sheets" aria-labelledby="unit-sheets-title">
    <div className="sheet-actions">
      <h2 id="unit-sheets-title">Unit cheat sheets</h2>
      <button className="button primary" type="button" disabled={!sheets.some(({ study }) => study)} onClick={() => window.print()}><Printer size={17} aria-hidden="true" /> Print unit / Save PDF</button>
    </div>
    <div className="unit-sheet-list">
      {sheets.map(({ chapter, study }) => study
        ? <article key={chapter.id} className="cheat-sheet" aria-labelledby={`sheet-chapter-${chapter.id}`}>
          <header className="sheet-heading">
            <div>
              <p><span className="sheet-print-unit">Module {unit.moduleId} · Unit {unit.number} · </span>Chapter {chapter.id} · pp. {chapter.pages}</p>
              <h3 id={`sheet-chapter-${chapter.id}`}>{chapter.title}</h3>
            </div>
            <a className="sheet-source" href={sourceLink(chapter.pages)} target="_blank" rel="noreferrer" aria-label={`Open ICAI PDF for Chapter ${chapter.id}`}>
              ICAI PDF <ExternalLink size={13} aria-hidden="true" />
            </a>
          </header>
          <div className="sheet-grid">{study.sheet.map(box => <section key={box.title} className="sheet-box">
            <h4>{box.title}</h4>
            <ul>{box.lines.map((line, index) => <li key={index}>{line}</li>)}</ul>
          </section>)}</div>
        </article>
        : <section key={chapter.id} className="panel standalone sheet-pending"><h3>{chapter.title}</h3><p className="muted">Cheat sheet pending.</p></section>)}
    </div>
  </section>
}

function Practice({ unitId, chapter, sourceLink }: { unitId: string; chapter: Chapter; sourceLink: (page: number) => string }) {
  const [opened, setOpened] = useState(false)
  const practice = getPracticeCase(unitId, chapter.id)
  return <details className="panel chapter-practice" onToggle={event => { if (event.currentTarget.open) setOpened(true) }}>
    <summary><FlaskConical size={17} aria-hidden="true" /> Hands-on practice</summary>
    {opened && <div className="chapter-practice-content">
      {practice && <ChapterPracticeCase practice={practice} sourceUrl={sourceLink(practice.page)} />}
      {unitId === 'forensic-accounting' && chapter.id === '1' && <InvestigationWorkpaper />}
      {unitId === 'forensic-accounting' && chapter.id === '5' && <FraudModel />}
      <ChapterTool unitId={unitId} chapterId={chapter.id} />
      <TopicLab lab={chapter.lab} />
      {unitId === 'forensic-accounting' && chapter.id === '4' && <RatioWorkpaper />}
      {chapter.prompts?.length ? <section className="panel study-block practice-written">
        <h3>Textbook descriptive questions</h3>
        {chapter.prompts.map((prompt, index) => <details key={prompt}>
          <summary>{prompt}</summary>
          <p>{practice?.descriptiveAnswers?.[index]}</p>
        </details>)}
      </section> : null}
    </div>}
  </details>
}
