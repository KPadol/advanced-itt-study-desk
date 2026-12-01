import { useEffect, useState } from 'react'
import { doc, onSnapshot, runTransaction, serverTimestamp, setDoc } from 'firebase/firestore'
import { ClipboardList, Copy, Gamepad2, UsersRound } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../app/auth'
import { firebase } from '../../data/firebase'
import { duelDecks, duelQuestions, newRoomCode, roomPattern } from '../../data/duel'
import type { Question } from '../../data/types'

interface Room { hostUid: string; guestUid: string; deck: string }
interface Result { score: number; total: number }
type LocalGame = { code: string; deck: string; first?: Result; second?: Result }

function Round({ questions, onFinish }: { questions: Question[]; onFinish: (result: Result) => void }) {
  const [picks, setPicks] = useState<number[]>([])
  const [selected, setSelected] = useState<number>()
  const question = questions[picks.length]
  return <section className="panel standalone quiz-run"><p className="eyebrow">Question {picks.length + 1} of {questions.length}</p>
    <h2 className="question-title">{question.prompt}</h2><div className="answer-options" aria-label="Answer options">{question.options.map((option, index) => <button key={option} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}><span>{String.fromCharCode(65 + index)}</span>{option}</button>)}</div>
    <button className="button primary" type="button" disabled={selected === undefined} onClick={() => {
      if (selected === undefined) return
      const next = [...picks, selected]
      if (next.length === questions.length) onFinish({ score: next.filter((pick, index) => pick === questions[index].answer).length, total: questions.length })
      else { setPicks(next); setSelected(undefined) }
    }}>{picks.length === questions.length - 1 ? 'Submit round' : 'Next question'}</button>
  </section>
}

function Leaderboard({ first, second, questions }: { first: Result; second: Result; questions: Question[] }) {
  return <section className="panel standalone duel-panel"><p className="eyebrow">Final score</p><h2>{first.score === second.score ? 'It’s a tie' : `Player ${first.score > second.score ? '1' : '2'} wins`}</h2>
    <div className="duel-scores"><div><span>Player 1</span><strong>{first.score} / {first.total}</strong></div><div><span>Player 2</span><strong>{second.score} / {second.total}</strong></div></div>
    <details className="solution-review"><summary>Review the answers</summary>{questions.map(item => <article key={item.id}><h3>{item.prompt}</h3><p><strong>{item.options[item.answer]}</strong></p><p>{item.explanation}</p><small className="source-note">ICAI · Module {item.sourceModule ?? '1'} · pp. {item.page}</small></article>)}</details>
  </section>
}

export function StudyDuel() {
  const [params, setParams] = useSearchParams()
  const roomCode = params.get('room')?.toUpperCase() ?? ''
  const { user, loading } = useAuth()
  const [game, setGame] = useState<LocalGame>()
  const [passing, setPassing] = useState(false)
  const [codeInput, setCodeInput] = useState('')
  const [selectedDeck, setSelectedDeck] = useState<string>(duelDecks[0].id)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function enter(create: boolean, provided = codeInput) {
    if (!firebase || !user || busy) return
    const db = firebase.db
    const uid = user.uid
    const code = create ? newRoomCode() : provided.trim().toUpperCase()
    if (!roomPattern.test(code)) { setError('Enter the eight-character room code.'); return }
    setBusy(true); setError('')
    const ref = doc(db, 'duels', code)
    try {
      await runTransaction(db, async transaction => {
        const entry = await transaction.get(ref)
        if (create) {
          if (entry.exists()) throw new Error('That room code is in use. Try creating the room again.')
          transaction.set(ref, { hostUid: uid, guestUid: '', deck: selectedDeck, createdAt: serverTimestamp() })
          return
        }
        if (!entry.exists()) throw new Error('Room not found. Check the code with your partner.')
        const state = entry.data() as Room
        if (state.hostUid === uid || state.guestUid === uid) return
        if (state.guestUid) throw new Error('This room already has two players.')
        transaction.update(ref, { guestUid: uid })
      })
      setParams({ room: code }); setCodeInput('')
    } catch (cause) {
      setError((cause as { code?: string })?.code ? 'Could not enter that room. Check the room code and try again.' : cause instanceof Error ? cause.message : 'Could not enter that room.')
    } finally { setBusy(false) }
  }

  if (game) {
    const deck = duelQuestions(game.code, game.deck)
    return <><header className="page-heading"><p className="eyebrow">Pass and play</p><h1>Study Duel</h1></header>
      {game.first && game.second ? <Leaderboard first={game.first} second={game.second} questions={deck} /> : passing ? <section className="panel standalone duel-panel"><h2>Pass the device to Player 2</h2><p className="muted">Both scores are revealed at the end.</p><button type="button" className="button primary" onClick={() => setPassing(false)}>Player 2 is ready</button></section> : <><p className="duel-player">Player {game.first ? 2 : 1}</p><Round key={game.first ? 2 : 1} questions={deck} onFinish={result => {
        if (game.first) setGame({ ...game, second: result })
        else { setGame({ ...game, first: result }); setPassing(true) }
      }} /></>}
      <button type="button" className="button secondary duel-back" onClick={() => { setGame(undefined); setPassing(false) }}>{game.second ? 'Back to lobby' : 'Leave duel'}</button></>
  }

  return <><header className="page-heading"><p className="eyebrow"><Gamepad2 size={16} aria-hidden="true" /> Study games</p><h1>Study Duel</h1><p className="muted">Answer the same five original questions as a classmate and compare scores at the end.</p></header>
    {!roomCode && <div className="workpaper-controls"><label>Question deck<select value={selectedDeck} onChange={event => setSelectedDeck(event.target.value)}>{duelDecks.map(deck => <option value={deck.id} key={deck.id}>{deck.label}</option>)}</select></label></div>}
    {roomCode && roomPattern.test(roomCode) && firebase && user ? <OnlineRound key={`${roomCode}/${user.uid}`} code={roomCode} uid={user.uid} busy={busy} error={error} onJoin={() => void enter(false, roomCode)} onLeave={() => { setParams({}); setError('') }} /> : <div className="card-grid duel-lobby">
      <section className="panel standalone"><Gamepad2 size={23} aria-hidden="true" /><h2>Pass and play</h2><p className="muted">Take turns on one device. Your scores stay hidden until you both finish.</p><button className="button primary" type="button" onClick={() => setGame({ code: newRoomCode(), deck: selectedDeck })}>Start a local duel</button></section>
      <section className="panel standalone"><UsersRound size={23} aria-hidden="true" /><h2>Play online</h2><p className="muted">Share a private room code with a classmate.</p>{firebase && user ? <div className="online-controls"><button type="button" disabled={busy} className="button primary" onClick={() => void enter(true)}>Create room</button><form onSubmit={event => { event.preventDefault(); void enter(false) }}><label>Room code<input value={codeInput} maxLength={8} onChange={event => setCodeInput(event.target.value.toUpperCase())} autoComplete="off" /></label><button type="submit" className="button secondary" disabled={busy}>Join room</button></form></div> : <p className="muted">{loading ? 'Checking sign-in…' : firebase ? <Link className="back-link" to="/account">Sign in for online rooms</Link> : 'Online rooms require Firebase configuration.'}</p>}{error && <p role="alert" className="account-error">{error}</p>}</section>
    </div>}
  </>
}

function OnlineRound({ code, uid, busy, error, onJoin, onLeave }: { code: string; uid: string; busy: boolean; error: string; onJoin: () => void; onLeave: () => void }) {
  const [room, setRoom] = useState<Room | null>()
  const [results, setResults] = useState<Record<string, Result>>({})
  const [resultLoaded, setResultLoaded] = useState(false)
  const [pending, setPending] = useState<Result>()
  const [status, setStatus] = useState('')
  const [copied, setCopied] = useState(false)
  const deck = duelQuestions(code, room?.deck ?? 'syllabus-v1')
  const member = Boolean(room && (room.hostUid === uid || room.guestUid === uid))

  useEffect(() => {
    if (!firebase) return
    return onSnapshot(doc(firebase.db, 'duels', code), entry => setRoom(entry.exists() ? entry.data() as Room : null), () => setStatus('Unable to read the room.'))
  }, [code])

  useEffect(() => {
    if (!firebase || !room || !member) return
    const { db } = firebase
    const subscriptions = [room.hostUid, room.guestUid].filter(Boolean).map(player => onSnapshot(doc(db, 'duels', code, 'results', player), item => {
      if (item.exists()) setResults(current => ({ ...current, [player]: item.data() as Result }))
      if (player === uid) setResultLoaded(true)
    }, () => setStatus('Unable to read scores.')))
    return () => subscriptions.forEach(unsubscribe => unsubscribe())
  }, [code, room, member, uid])

  async function submit(result: Result) {
    if (!firebase) return
    setPending(result); setStatus('')
    try { await setDoc(doc(firebase.db, 'duels', code, 'results', uid), result) }
    catch { setStatus('Could not submit your score. You can retry.') }
  }

  const first = room && results[room.hostUid]
  const second = room && results[room.guestUid]
  return <><section className="panel standalone duel-panel"><p className="eyebrow">Online room</p><h2 className="room-code">{code}</h2>
    {room && <p className="muted">{duelDecks.find(item => item.id === room.deck)?.label ?? 'Question deck unavailable'}</p>}
    {member && <button className="button secondary" type="button" onClick={async () => { try { await navigator.clipboard.writeText(code); setCopied(true) } catch { setStatus('Select and copy the displayed room code.') } }}><Copy size={16} aria-hidden="true" />{copied ? 'Copied' : 'Copy room code'}</button>}
    {room === undefined ? <p role="status">Loading room…</p> : !room ? <p role="status">Room unavailable.</p> : !member ? <button type="button" className="button primary" disabled={busy || Boolean(room.guestUid)} onClick={onJoin}>{room.guestUid ? 'Room full' : 'Join this room'}</button> : !room.guestUid ? <p role="status">Waiting for Player 2 to join.</p> : <p role="status">You are Player {room.hostUid === uid ? 1 : 2}.</p>}
    {(error || status) && <p className="account-error" role="alert">{error || status}</p>}
    {pending && status && !results[uid] && <button className="button secondary" type="button" onClick={() => void submit(pending)}>Retry submission</button>}
  </section>
    {room?.guestUid && member && resultLoaded && deck.length === 5 && (first && second ? <Leaderboard first={first} second={second} questions={deck} /> : results[uid] || pending ? <p className="duel-player" role="status">{results[uid] ? 'Round submitted. Waiting for the other player.' : 'Submitting your score…'}</p> : <Round questions={deck} onFinish={result => void submit(result)} />)}
    <button className="button secondary duel-back" type="button" onClick={onLeave}><ClipboardList size={16} aria-hidden="true" /> Back to lobby</button></>
}
