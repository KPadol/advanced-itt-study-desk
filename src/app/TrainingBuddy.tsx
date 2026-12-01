import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { arrayRemove, arrayUnion, deleteDoc, doc, onSnapshot, runTransaction, serverTimestamp, setDoc } from 'firebase/firestore'
import { Check, Copy } from 'lucide-react'
import { firebase } from '../data/firebase'
import { newRoomCode, roomPattern } from '../data/duel'
import { useAuth } from './auth'
import { useProgress } from './progress'

interface BuddyRoom {
  hostUid: string
  partnerUid: string
}

export function TrainingBuddy({ days }: { days: number[] }) {
  const { user } = useAuth()
  const { progress } = useProgress()

  return <section className="panel standalone training-buddy" aria-labelledby="training-buddy-heading">
    <h2 id="training-buddy-heading">Training Buddy</h2>
    <p className="muted">Team up with one friend and check in together over 15 days.</p>
    {user && (progress.trainingBuddy
      ? <BuddyRoomView key={progress.trainingBuddy} code={progress.trainingBuddy} uid={user.uid} days={days} />
      : <BuddyLobby uid={user.uid} />)}
  </section>
}

function BuddyLobby({ uid }: { uid: string }) {
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function connect(create: boolean) {
    if (!firebase || pending) return
    const { db } = firebase
    const code = create ? newRoomCode() : input.trim().toUpperCase()
    if (!roomPattern.test(code)) {
      setError('Enter the eight-character code from your friend.')
      return
    }
    setPending(true)
    setError('')

    const roomRef = doc(db, 'trainingBuddies', code)
    const pointer = doc(db, 'users', uid, 'progress', 'training-buddy')
    try {
      await runTransaction(db, async transaction => {
        if ((await transaction.get(pointer)).exists()) return
        const room = await transaction.get(roomRef)
        if (create) {
          if (room.exists()) throw new Error('Room code already in use')
          transaction.set(roomRef, { hostUid: uid, partnerUid: '', createdAt: serverTimestamp() })
        } else {
          const value = room.data() as BuddyRoom | undefined
          if (!value) throw new Error('Room not found')
          if (value.hostUid !== uid && value.partnerUid !== uid) {
            if (value.partnerUid) throw new Error('Room is full')
            transaction.update(roomRef, { partnerUid: uid })
          }
        }
        transaction.set(pointer, { kind: 'training-buddy', value: code })
      })
    } catch {
      setError(create ? 'Couldn’t create a buddy room. Try again.' : 'Couldn’t join. Check the code and ask your friend if their room is still open.')
    } finally {
      setPending(false)
    }
  }

  function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void connect(false)
  }

  return <div className="buddy-lobby">
    <button className="button primary" type="button" disabled={pending} onClick={() => void connect(true)}>Create buddy room</button>
    <form className="study-entry-form buddy-join" onSubmit={join}>
      <label>Friend’s room code<input value={input} onChange={event => setInput(event.target.value.toUpperCase())} maxLength={8} autoComplete="off" required /></label>
      <button className="button secondary" type="submit" disabled={pending}>Join room</button>
    </form>
    {pending && <p role="status">Connecting to your room…</p>}
    {error && <p className="account-error" role="alert">{error}</p>}
  </div>
}

function BuddyRoomView({ code, uid, days }: { code: string; uid: string; days: number[] }) {
  const [room, setRoom] = useState<BuddyRoom>()
  const [myDays, setMyDays] = useState<number[]>([])
  const [checkinsLoaded, setCheckinsLoaded] = useState(false)
  const [friendDays, setFriendDays] = useState<number[]>([])
  const [pending, setPending] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const friend = room?.hostUid === uid ? room.partnerUid : room?.hostUid
  const inRoom = Boolean(room)

  useEffect(() => {
    if (!firebase) return
    const ref = doc(firebase.db, 'trainingBuddies', code)
    return onSnapshot(ref, { includeMetadataChanges: true }, snapshot => {
      if (snapshot.exists()) setRoom(snapshot.data() as BuddyRoom)
      else if (!snapshot.metadata.fromCache) setLoadFailed(true)
    }, () => setLoadFailed(true))
  }, [code])

  useEffect(() => {
    if (!firebase || !inRoom) return
    return onSnapshot(doc(firebase.db, 'trainingBuddies', code, 'checkins', uid), { includeMetadataChanges: true }, snapshot => {
      setMyDays(snapshot.data()?.days ?? [])
      if (!snapshot.metadata.fromCache) setCheckinsLoaded(true)
    }, () => setError('Couldn’t load your check-ins.'))
  }, [code, uid, inRoom])

  useEffect(() => {
    if (!firebase || !friend) return
    return onSnapshot(doc(firebase.db, 'trainingBuddies', code, 'checkins', friend), snapshot => {
      setFriendDays(snapshot.data()?.days ?? [])
    }, () => setError('Couldn’t load your friend’s check-ins.'))
  }, [code, friend])

  async function checkIn(day: number) {
    if (!firebase || pending || !checkinsLoaded) return
    const ref = doc(firebase.db, 'trainingBuddies', code, 'checkins', uid)
    setPending(true)
    setError('')
    try {
      await setDoc(ref, { days: myDays.includes(day) ? arrayRemove(day) : arrayUnion(day) }, { merge: true })
    } catch {
      setError('Couldn’t save this check-in. Try again.')
    } finally {
      setPending(false)
    }
  }

  async function disconnect() {
    if (!firebase || pending) return
    setPending(true)
    setError('')
    try {
      await deleteDoc(doc(firebase.db, 'users', uid, 'progress', 'training-buddy'))
    } catch {
      setError('Couldn’t remove the room from your tracker. Try again.')
    } finally {
      setPending(false)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setMessage('Room code copied.')
    } catch {
      setMessage('Select the room code to copy it.')
    }
  }

  const together = myDays.filter(day => friendDays.includes(day)).length
  return <div className="buddy-room">
    {loadFailed ? <p className="account-error" role="alert">Couldn’t load this buddy room.</p>
      : !room ? <p role="status">Loading your room…</p> : <>
        <div className="entry-actions"><span>Room code <strong className="room-code">{code}</strong></span>
          <button type="button" className="button secondary" onClick={() => void copy()}><Copy size={15} aria-hidden="true" />Copy code</button></div>
        <p className="muted">{friend ? `${together} of 15 days checked in together` : 'Share this code with a friend. Invitations are open for seven days.'}</p>
        <h3>Your check-ins</h3>
        <div className="day-grid buddy-days" role="group" aria-label="Your buddy check-ins">
          {days.map(day => <button className={myDays.includes(day) ? 'is-done' : ''} key={day} type="button" disabled={pending || !checkinsLoaded} aria-pressed={myDays.includes(day)} aria-label={`Check in on Day ${day}`} onClick={() => void checkIn(day)}>{myDays.includes(day) && <Check size={12} aria-hidden="true" />}{day}</button>)}
        </div>
        {friend && <>
          <h3>Your friend’s check-ins</h3>
          <ul className="day-grid buddy-days" aria-label="Friend’s check-ins">
            {days.map(day => <li className={friendDays.includes(day) ? 'is-done' : ''} key={day} aria-label={`Day ${day}, ${friendDays.includes(day) ? 'checked in' : 'pending'}`}>{friendDays.includes(day) && <Check size={12} aria-hidden="true" />}{day}</li>)}
          </ul>
        </>}
      </>}
    <div className="entry-actions">
      <button className="button secondary" type="button" disabled={pending} onClick={() => void disconnect()}>Remove room from my tracker</button>
      {message && <span role="status">{message}</span>}
    </div>
    {error && <p className="account-error" role="alert">{error}</p>}
  </div>
}
