import { useEffect, useRef, useState } from 'react'
import { Bookmark, Check, ClipboardList, Clock3, TriangleAlert, X } from 'lucide-react'
import type { Question, UnitContent } from '../../data/types'
import { Badge } from '../ui/StudyUI'
import { useProgress } from '../../app/progress'

type QuizMode = 'practice' | 'timed' | 'trap'
type Bank = 'all' | 'textbook' | 'practice'
interface Session {
  id: string
  questions: Question[]
  mode: QuizMode
  deadline?: number
}

const modeOptions = [
  { id: 'practice', title: 'Practice', detail: 'Untimed, with feedback after each question.', icon: ClipboardList },
  { id: 'timed', title: 'Timed simulation', detail: 'One minute per question. Unanswered items count towards the total.', icon: Clock3 },
  { id: 'trap', title: 'Exam trap drill', detail: 'Focus on ambiguous wording and cross-chapter questions.', icon: TriangleAlert },
] as const

export function Quiz({ unitId, content, initialChapter }: { unitId: string; content: UnitContent; initialChapter: string }) {
  const [mode, setMode] = useState<QuizMode>('practice')
  const [chapter, setChapter] = useState(initialChapter)
  const [bank, setBank] = useState<Bank>('all')
  const [session, setSession] = useState<Session>()
  const pool = content.questions.filter(question => (chapter === 'all' || question.chapterId === chapter) && (bank === 'all' || question.source === bank) && (mode !== 'trap' || question.trap))

  if (session) return <QuizRun unitId={unitId} session={session} onClose={() => setSession(undefined)} />

  return <section className="panel standalone quiz-setup">
    <h2>Build a practice session</h2><p className="muted">{content.answerNote}</p>
    <div className="quiz-options" aria-label="Quiz mode">{modeOptions.map(({ id, title, detail, icon: Icon }) => <button type="button" key={id} aria-pressed={id === mode} onClick={() => setMode(id)}><Icon size={20} aria-hidden="true" /><strong>{title}</strong><span>{detail}</span></button>)}</div>
    <div className="workpaper-controls"><label>Chapter<select value={chapter} onChange={event => setChapter(event.target.value)}><option value="all">All chapters</option>{content.chapters.map(item => <option key={item.id} value={item.id}>{item.id}. {item.shortTitle}</option>)}</select></label><label>Question bank<select value={bank} onChange={event => setBank(event.target.value as Bank)}><option value="all">All questions</option><option value="textbook">ICAI textbook</option><option value="practice">Additional practice</option></select></label></div>
    <button type="button" className="button primary" disabled={!pool.length} onClick={() => setSession({ id: crypto.randomUUID(), questions: pool, mode, deadline: mode === 'timed' ? Date.now() + pool.length * 60_000 : undefined })}>Start {pool.length ? `${pool.length}-question session` : 'session'}</button>
    {!pool.length && <p role="status">No questions match these filters.</p>}
  </section>
}

function QuizRun({ unitId, session, onClose }: { unitId: string; session: Session; onClose: () => void }) {
  const { questions, deadline, mode } = session
  const { progress, saveAttempt, toggleBookmark } = useProgress()
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number>()
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [seconds, setSeconds] = useState(questions.length * 60)
  const [done, setDone] = useState(false)
  const [quit, setQuit] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const question = questions[index]
  const submitted = answers[question.id]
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
    <details className="solution-review"><summary>Review the answers</summary>{questions.map(item => <article key={item.id}><h3>{item.prompt}</h3><p><strong>{answers[item.id] === undefined ? 'Unanswered' : answers[item.id] === item.answer ? 'Correct' : 'Incorrect'}.</strong> {item.options[item.answer]}</p><p>{item.explanation}</p><small className="source-note">ICAI FAFD · pp. {item.page}</small></article>)}</details>
    <button type="button" className="button primary" onClick={onClose}>Set up another session</button></section>

  return <section className="panel standalone quiz-run">
    <div className="quiz-top"><p className="eyebrow">Question {index + 1} of {questions.length} · {question.source === 'textbook' ? 'ICAI textbook' : 'Additional practice'}</p>{deadline && <span role="timer" className="timer"><Clock3 size={17} aria-hidden="true" />{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>}</div>
    <progress className="progress-line" value={Object.keys(answers).length} max={questions.length} aria-label="Questions answered" />
    <h2 className="question-title" tabIndex={-1} ref={heading}>{question.prompt}</h2>
    <div className="answer-options" role="group" aria-label="Answer options">{question.options.map((option, i) => <button type="button" key={option} aria-pressed={selected === i} disabled={submitted !== undefined} className={submitted !== undefined ? i === question.answer ? 'answer-correct' : i === submitted ? 'answer-incorrect' : '' : ''} onClick={() => setSelected(i)}><span>{String.fromCharCode(65 + i)}</span>{option}{submitted !== undefined && i === question.answer && <Check size={17} aria-label="Correct answer" />}{submitted === i && submitted !== question.answer && <X size={17} aria-label="Incorrect selection" />}</button>)}</div>
    {submitted !== undefined && <div className="answer-feedback" aria-live="polite"><strong>{submitted === question.answer ? 'Correct' : 'Incorrect'}</strong><p>{question.explanation}</p><p className="source-note">ICAI FAFD · pp. {question.page}</p>{question.trap && <div className="trap-box"><Badge kind="trap" /><p>{question.trap}</p><button type="button" className="button secondary" aria-pressed={saved} onClick={() => toggleBookmark(bookmark)}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />{saved ? 'Saved to traps' : 'Bookmark trap'}</button></div>}</div>}
    <div className="quiz-actions">{submitted === undefined ? <button type="button" className="button primary" disabled={selected === undefined} onClick={() => { if (selected !== undefined && (!deadline || Date.now() < deadline)) setAnswers(current => ({ ...current, [question.id]: selected })) }}>Check answer</button> : <button type="button" className="button primary" onClick={() => { if (index === questions.length - 1) setDone(true); else { setIndex(i => i + 1); setSelected(undefined) } }}>{index === questions.length - 1 ? 'See score' : 'Next question'}</button>}{!quit && <button type="button" className="button secondary" onClick={() => setQuit(true)}>End session</button>}</div>
    {quit && <div className="trap-box"><p>Finish this session and record any remaining items as unanswered?</p><div className="quiz-actions"><button type="button" className="button primary" onClick={() => setDone(true)}>Finish and record score</button><button type="button" className="button secondary" onClick={() => setQuit(false)}>Continue practice</button></div></div>}
  </section>
}
