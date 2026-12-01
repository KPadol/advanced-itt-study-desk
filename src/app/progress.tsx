import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { collection, deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore'
import { firebase } from '../data/firebase'
import { useAuth } from './auth'

export interface Attempt {
  id: string
  unitId: string
  date: string
  correct: number
  total: number
  mode: 'practice' | 'timed' | 'trap'
}

interface Progress {
  chapters: string[]
  days: number[]
  bookmarks: string[]
  attempts: Attempt[]
  recent?: { unitId: string; chapterId: string }
}

type RecordValue =
  | { kind: 'chapter' | 'bookmark'; value: string }
  | { kind: 'day'; value: number }
  | { kind: 'attempt'; value: Attempt }
  | { kind: 'recent'; value: NonNullable<Progress['recent']> }

const storageKey = 'advanced-itt-study-desk-v1'
const empty: Progress = { chapters: [], days: [], bookmarks: [], attempts: [] }

function readProgress(): Progress {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (!value || typeof value !== 'object') return empty
    return {
      chapters: Array.isArray(value.chapters) ? value.chapters.filter((v: unknown) => typeof v === 'string') : [],
      days: Array.isArray(value.days) ? value.days.filter((v: unknown) => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 15) : [],
      bookmarks: Array.isArray(value.bookmarks) ? value.bookmarks.filter((v: unknown) => typeof v === 'string') : [],
      attempts: Array.isArray(value.attempts) ? value.attempts.filter((v: Attempt | null) => v && typeof v.id === 'string' && typeof v.date === 'string' && Number.isFinite(v.correct) && v.total > 0) : [],
      recent: typeof value.recent?.unitId === 'string' && typeof value.recent?.chapterId === 'string' ? value.recent : undefined,
    }
  } catch {
    return empty
  }
}

function toggle<T>(items: T[], item: T) {
  return items.includes(item) ? items.filter(value => value !== item) : [...items, item]
}

interface ProgressContext {
  progress: Progress
  storageAvailable: boolean
  syncStatus: string
  toggleChapter: (id: string) => void
  toggleDay: (day: number) => void
  toggleBookmark: (id: string) => void
  saveAttempt: (attempt: Attempt) => void
  setRecent: (unitId: string, chapterId: string) => void
}

const Context = createContext<ProgressContext | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  return <ProgressStore key={user?.uid ?? 'local'} uid={user?.uid}>{children}</ProgressStore>
}

function ProgressStore({ children, uid }: { children: ReactNode; uid?: string }) {
  const [progress, setProgress] = useState(uid ? () => empty : readProgress)
  const [storageAvailable, setStorageAvailable] = useState(true)
  const [syncStatus, setSyncStatus] = useState(uid ? 'Loading account progress…' : 'Progress saved on this device')
  const [writeError, setWriteError] = useState(false)

  useEffect(() => {
    if (uid) return
    try { localStorage.setItem(storageKey, JSON.stringify(progress)) }
    catch { setStorageAvailable(false) }
  }, [uid, progress])

  useEffect(() => {
    if (!uid || !firebase) return
    return onSnapshot(collection(firebase.db, 'users', uid, 'progress'), { includeMetadataChanges: true }, snapshot => {
      setProgress(readCloudProgress(snapshot.docs.map(item => item.data() as RecordValue)))
      setSyncStatus(snapshot.metadata.hasPendingWrites ? 'Syncing progress…' : snapshot.metadata.fromCache ? 'Waiting for cloud connection…' : 'Progress synced to your account')
    }, () => setSyncStatus('Unable to load account progress. Reopen the app to retry.'))
  }, [uid])

  const writeRemote = useCallback((id: string, record?: RecordValue) => {
    if (!uid || !firebase) return
    const ref = doc(firebase.db, 'users', uid, 'progress', id)
    const write = record ? setDoc(ref, record) : deleteDoc(ref)
    void write.then(() => setWriteError(false), () => setWriteError(true))
  }, [uid])

  const saveAttempt = useCallback((attempt: Attempt) => {
    if (uid) writeRemote(`attempt-${attempt.id}`, { kind: 'attempt', value: attempt })
    else setProgress(current => current.attempts.some(item => item.id === attempt.id)
      ? current : { ...current, attempts: [attempt, ...current.attempts] })
  }, [uid, writeRemote])

  const setRecent = useCallback((unitId: string, chapterId: string) => {
    if (uid) writeRemote('recent', { kind: 'recent', value: { unitId, chapterId } })
    else setProgress(current => current.recent?.unitId === unitId && current.recent.chapterId === chapterId
      ? current : { ...current, recent: { unitId, chapterId } })
  }, [uid, writeRemote])

  const context: ProgressContext = {
    progress, storageAvailable,
    syncStatus: writeError ? 'A progress change could not sync. Check your connection and try again.' : syncStatus,
    toggleChapter: id => uid ? writeRemote(`chapter-${encodeURIComponent(id)}`, progress.chapters.includes(id) ? undefined : { kind: 'chapter', value: id })
      : setProgress(current => ({ ...current, chapters: toggle(current.chapters, id) })),
    toggleDay: day => uid ? writeRemote(`day-${day}`, progress.days.includes(day) ? undefined : { kind: 'day', value: day })
      : setProgress(current => ({ ...current, days: toggle(current.days, day) })),
    toggleBookmark: id => uid ? writeRemote(`bookmark-${encodeURIComponent(id)}`, progress.bookmarks.includes(id) ? undefined : { kind: 'bookmark', value: id })
      : setProgress(current => ({ ...current, bookmarks: toggle(current.bookmarks, id) })),
    saveAttempt, setRecent,
  }
  return <Context.Provider value={context}>{children}</Context.Provider>
}

function readCloudProgress(records: RecordValue[]): Progress {
  const current: Progress = { chapters: [], days: [], bookmarks: [], attempts: [] }
  for (const record of records) {
    switch (record.kind) {
      case 'chapter': current.chapters.push(record.value); break
      case 'day': current.days.push(record.value); break
      case 'bookmark': current.bookmarks.push(record.value); break
      case 'attempt': current.attempts.push(record.value); break
      case 'recent': current.recent = record.value; break
    }
  }
  current.attempts.sort((a, b) => b.date.localeCompare(a.date))
  return current
}

export function useProgress() {
  const context = useContext(Context)
  if (!context) throw new Error('ProgressProvider is required')
  return context
}
