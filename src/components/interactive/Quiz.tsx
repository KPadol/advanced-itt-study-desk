import { useEffect, useRef, useState } from 'react'
import { Bookmark, Check, ClipboardList, Clock3, ExternalLink, TriangleAlert, X } from 'lucide-react'
import type { Question, UnitContent } from '../../data/types'
import { Badge } from '../ui/StudyUI'
import { useProgress } from '../../app/progress'
import { books, pageLink } from '../../data/book-sources'
import { mockPool, mockQuestions } from '../../data/mock-pool'

type QuizMode = 'practice' | 'timed' | 'trap'
type Bank = 'all' | 'textbook' | 'practice'
interface Session {
  id: string
  questions: Question[]
  mode: QuizMode
  deadline?: number
  exam?: boolean
}

const modeOptions = [
  { id: 'practice', title: 'Practice', detail: 'Untimed, with feedback after each question.', icon: ClipboardList },
  { id: 'timed', title: 'Timed simulation', detail: '72 seconds per question. Unanswered items count towards the total.', icon: Clock3 },
  { id: 'trap', title: 'Exam trap drill', detail: 'Focus on ambiguous wording and cross-chapter questions.', icon: TriangleAlert },
] as const

export function Quiz({ unitId, content, initialChapter }: { unitId: string; content: UnitContent; initialChapter: string }) {
  const [mode, setMode] = useState<QuizMode>('practice')
  const [chapter, setChapter] = useState(initialChapter)
  const hasTextbook = content.questions.some(question => question.source === 'textbook')
  const linked = content.questions.some(question => question.reference)
  const [bank, setBank] = useState<Bank>(linked ? 'practice' : 'all')
  const [section, setSection] = useState('all')
  const [limit, setLimit] = useState(linked ? 20 : Infinity)
  const [session, setSession] = useState<Session>()
  const scoped = content.questions.filter(question => (chapter === 'all' || question.chapterId === chapter) && (bank === 'all' || question.source === bank) && (mode !== 'trap' || question.trap))
  const sections = [...new Set(scoped.flatMap(question => question.reference ? [question.reference.section] : []))]
  const pool = scoped.filter(question => bank !== 'textbook' || section === 'all' || question.reference?.section === section)
  const selectedCount = Math.min(pool.length, limit)

  if (session) return <QuizRun unitId={unitId} session={session} content={content} onClose={() => setSession(undefined)} />

  return <section className="panel standalone quiz-setup">
    <h2>Build a practice session</h2><p className="muted">{content.answerNote}</p>
    <div className="quiz-options" aria-label="Quiz mode">{modeOptions.map(({ id, title, detail, icon: Icon }) => <button type="button" key={id} aria-pressed={id === mode} onClick={() => { setMode(id); setSection('all'); if (id === 'trap' && linked) setBank('all') }}><Icon size={20} aria-hidden="true" /><strong>{title}</strong><span>{detail}</span></button>)}</div>
    <div className="workpaper-controls"><label>Chapter<select value={chapter} onChange={event => { setChapter(event.target.value); setSection('all') }}><option value="all">All chapters</option>{content.chapters.map(item => <option key={item.id} value={item.id}>{item.id}. {item.shortTitle}</option>)}</select></label>{hasTextbook && <label>Question bank<select value={bank} onChange={event => { setBank(event.target.value as Bank); setSection('all') }}><option value="all">All questions</option><option value="textbook">{linked ? 'ICAI textbook · source linked' : 'ICAI textbook'}</option><option value="practice">Original practice</option></select></label>}
    {bank === 'textbook' && sections.length > 1 && <label>Printed section<select value={section} onChange={event => setSection(event.target.value)}><option value="all">All sections</option>{sections.map(label => <option key={label}>{label}</option>)}</select></label>}
    {pool.length > 10 && <label>Session length<select value={String(limit < pool.length ? limit : Infinity)} onChange={event => setLimit(Number(event.target.value))}>{[10, 20, 50, 100].filter(length => length < pool.length).map(length => <option key={length} value={length}>{length} questions</option>)}<option value="Infinity">All {pool.length} questions</option></select></label>}</div>
    <button type="button" className="button primary" disabled={!selectedCount} onClick={() => setSession({ id: crypto.randomUUID(), questions: pool.slice(0, selectedCount), mode, deadline: mode === 'timed' ? Date.now() + selectedCount * 72_000 : undefined })}>Start {selectedCount ? `${selectedCount}-question session` : 'session'}</button>
    {!pool.length && <p role="status">No questions match these filters.</p>}
  </section>
}

function BookLink({ item, content, answer = false }: { item: Question; content: UnitContent; answer?: boolean }) {
  const page = answer ? item.reference && (item.reference.keyPage ?? item.page) : item.reference?.questionPage ?? item.page
  if (!page) return null
  const book = item.sourceModule ? books[item.sourceModule] : { url: content.sourceUrl, pageOffset: content.sourcePageOffset ?? 0 }
  return <a className="textbook-link" href={pageLink(book.url, book.pageOffset, page)} target="_blank" rel="noreferrer"><ExternalLink size={13} aria-hidden="true" />{answer && item.reference?.keyPage ? 'Open printed key' : !answer && item.reference ? 'Open ICAI question' : 'Read source'} · p. {page}</a>
}

export function MockExam() {
  const [session, setSession] = useState<Session>()
  const count = Math.min(mockPool.length, 100)
  return <>
    <header className="page-heading"><p className="eyebrow">Exam practice</p><h1>Full-syllabus mock exam</h1><p className="muted">{count} original questions across both modules · 120 minutes</p></header>
    {session ? <QuizRun session={session} unitId="full-syllabus" content={{ chapters: [], questions: mockPool, sourceLabel: 'ICAI', sourceUrl: books['1'].url, answerNote: '' }} onClose={() => setSession(undefined)} /> : <section className="panel standalone quiz-setup"><h2>Take a timed mock</h2><p className="muted">Answer in any order. You can change choices before submitting, and explanations appear after the exam. Unanswered items earn zero marks.</p><button type="button" className="button primary" onClick={() => setSession({ id: crypto.randomUUID(), questions: mockQuestions(count), mode: 'timed', exam: true, deadline: Date.now() + 120 * 60_000 })}>Start mock exam</button></section>}
  </>
}

function QuizRun({ unitId, session, content, onClose }: { unitId: string; session: Session; content: UnitContent; onClose: () => void }) {
  const { questions, deadline, mode, exam } = session
  const { progress, saveAttempt, toggleBookmark } = useProgress()
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number>()
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [seconds, setSeconds] = useState(questions.length * 72)
  const [done, setDone] = useState(false)
  const [quit, setQuit] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const question = questions[index]
  const submitted = exam ? undefined : answers[question.id]
  const correct = questions.filter(item => answers[item.id] === item.answer).length
  const bookmark = `${unitId}/${question.id}`
  const saved = progress.bookmarks.includes(bookmark)

  useEffect(() => { heading.current?.focus() }, [index, done])

  useEffect(() => {
    if (!deadline || done) return
    const update = () => setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
    update()
    const timer = window.setInterval(update, 250)
    return () => window.clearInterval(timer)
  }, [deadline, done])

  useEffect(() => {
    if (deadline && seconds === 0) setDone(true)
  }, [deadline, seconds])

  useEffect(() => {
    if (done) saveAttempt({ id: session.id, unitId, date: new Date().toISOString(), correct, total: questions.length, mode })
  }, [done, correct, questions.length, mode, session.id, unitId, saveAttempt])

  if (done) return <section className="panel standalone quiz-result"><Badge kind="workflow" /><h2 tabIndex={-1} ref={heading}>{seconds === 0 ? 'Time is up' : 'Session complete'}</h2><p className="quiz-score">{correct}<small> / {questions.length}</small></p><p>{Object.keys(answers).length} answered · {questions.length - Object.keys(answers).length} unanswered</p>
    <details className="solution-review"><summary>Review the answers</summary>{questions.map(item => <article key={item.id}><h3>{item.prompt}</h3><p><strong>{answers[item.id] === undefined ? 'Unanswered' : answers[item.id] === item.answer ? 'Correct' : 'Incorrect'}.</strong> {item.options[item.answer]}</p><p>{item.explanation}</p><div className="quiz-answer-sources"><BookLink item={item} content={content} /><BookLink item={item} content={content} answer /></div></article>)}</details>
    <button type="button" className="button primary" onClick={onClose}>Set up another session</button></section>

  return <section className="panel standalone quiz-run">
    <div className="quiz-top"><p className="eyebrow">Question {index + 1} of {questions.length} · {question.source === 'textbook' ? 'ICAI textbook' : 'Additional practice'}</p>{deadline && <span role="timer" className="timer"><Clock3 size={17} aria-hidden="true" />{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>}</div>
    <progress className="progress-line" value={Object.keys(answers).length} max={questions.length} aria-label="Questions answered" />
    {exam && <details className="exam-navigator"><summary>{Object.keys(answers).length} answered · Jump to a question</summary><div>{questions.map((item, i) => <button key={item.id} type="button" className={i === index ? 'exam-current' : answers[item.id] !== undefined ? 'exam-answered' : ''} aria-current={i === index ? 'step' : undefined} aria-label={`Question ${i+1}, ${answers[item.id] !== undefined ? 'answered' : 'unanswered'}`} onClick={() => setIndex(i)}>{i+1}</button>)}</div></details>}
    <h2 className="question-title" tabIndex={-1} ref={heading}>{question.prompt}</h2>
    {question.reference && <><p className="muted">Read the question on the printed page, then choose its option here.</p><BookLink item={question} content={content} /></>}
    <div className="answer-options" role="group" aria-label="Answer options">{question.options.map((option, i) => <button type="button" key={option} aria-pressed={(exam ? answers[question.id] : selected) === i} disabled={submitted !== undefined} className={submitted !== undefined ? i === question.answer ? 'answer-correct' : i === submitted ? 'answer-incorrect' : '' : ''} onClick={() => { if (exam) { if (!deadline || Date.now() < deadline) setAnswers(current => ({ ...current, [question.id]: i })) } else setSelected(i) }}><span>{String.fromCharCode(65 + i)}</span>{option}{submitted !== undefined && i === question.answer && <Check size={17} aria-label="Correct answer" />}{submitted === i && submitted !== question.answer && <X size={17} aria-label="Incorrect selection" />}</button>)}</div>
    {submitted !== undefined && <div className="answer-feedback" aria-live="polite"><strong>{submitted === question.answer ? 'Correct' : 'Incorrect'}</strong><p>{question.explanation}</p><div className="quiz-answer-sources">{!question.reference && <BookLink item={question} content={content} />}<BookLink item={question} content={content} answer /></div>{question.trap && <div className="trap-box"><Badge kind="trap" /><p>{question.trap}</p><button type="button" className="button secondary" aria-pressed={saved} onClick={() => toggleBookmark(bookmark)}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />{saved ? 'Saved to traps' : 'Bookmark trap'}</button></div>}</div>}
    {exam ? <div className="quiz-actions"><button type="button" className="button secondary" disabled={index === 0} onClick={() => setIndex(i => i-1)}>Previous</button><button type="button" className="button primary" disabled={index === questions.length - 1} onClick={() => setIndex(i => i+1)}>Next question</button>{!quit && <button type="button" className="button secondary" onClick={() => setQuit(true)}>Submit mock exam</button>}</div> : <div className="quiz-actions">{submitted === undefined ? <button type="button" className="button primary" disabled={selected === undefined} onClick={() => { if (selected !== undefined && (!deadline || Date.now() < deadline)) setAnswers(current => ({ ...current, [question.id]: selected })) }}>Check answer</button> : <button type="button" className="button primary" onClick={() => { if (index === questions.length - 1) setDone(true); else { setIndex(i => i + 1); setSelected(undefined) } }}>{index === questions.length - 1 ? 'See score' : 'Next question'}</button>}{!quit && <button type="button" className="button secondary" onClick={() => setQuit(true)}>End session</button>}</div>}
    {quit && <div className="trap-box"><p>Finish this session and record any remaining items as unanswered?</p><div className="quiz-actions"><button type="button" className="button primary" onClick={() => setDone(true)}>Finish and record score</button><button type="button" className="button secondary" onClick={() => setQuit(false)}>Continue practice</button></div></div>}
  </section>
}
