import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { collection, deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore'
import { firebase } from '../data/firebase'

export interface Attempt {
  id: string
  unitId: string
  date: string
  correct: number
  total: number
  mode: 'practice' | 'timed' | 'trap'
}

export interface SavedItemFields {
  title: string
  note: string
  url: string
}

export interface SavedItem extends SavedItemFields {
  id: string
  updatedAt: number
}

type Theme = 'light' | 'dark'

interface Progress {
  chapters: string[]
  pythonTasks: string[]
  days: number[]
  dayBook: Partial<Record<number, string>>
  bookmarks: string[]
  savedItems: SavedItem[]
  attempts: Attempt[]
  theme?: Theme
  trainingBuddy?: string
  recent?: { unitId: string; chapterId: string }
}

type RecordValue =
  | { kind: 'chapter' | 'bookmark' | 'python-task'; value: string }
  | { kind: 'day'; value: number }
  | { kind: 'day-book'; value: { day: number; text: string } }
  | { kind: 'saved-item'; value: SavedItem }
  | { kind: 'appearance'; value: Theme }
  | { kind: 'training-buddy'; value: string }
  | { kind: 'attempt'; value: Attempt }
  | { kind: 'recent'; value: NonNullable<Progress['recent']> }

const empty: Progress = { chapters: [], pythonTasks: [], days: [], dayBook: {}, bookmarks: [], savedItems: [], attempts: [] }

interface ProgressContext {
  progress: Progress
  syncStatus: string
  toggleChapter: (id: string) => void
  toggleDay: (day: number) => void
  toggleBookmark: (id: string) => void
  completePythonTask: (id: string) => Promise<void>
  saveDayBook: (day: number, text: string) => Promise<void>
  saveItem: (id: string, item: SavedItemFields) => Promise<void>
  removeItem: (id: string) => Promise<void>
  setTheme: (theme: Theme) => void
  saveAttempt: (attempt: Attempt) => void
  setRecent: (unitId: string, chapterId: string) => void
}

const Context = createContext<ProgressContext | null>(null)

export function ProgressProvider({ children, uid }: { children: ReactNode; uid: string }) {
  const [progress, setProgress] = useState(empty)
  const [syncStatus, setSyncStatus] = useState('Loading account progress…')
  const [writeError, setWriteError] = useState(false)

  useEffect(() => {
    if (!firebase) return
    return onSnapshot(collection(firebase.db, 'users', uid, 'progress'), { includeMetadataChanges: true }, snapshot => {
      setProgress(readCloudProgress(snapshot.docs.map(item => item.data() as RecordValue)))
      setSyncStatus(snapshot.metadata.hasPendingWrites ? 'Syncing progress…' : snapshot.metadata.fromCache ? 'Waiting for cloud connection…' : 'Progress synced to your account')
    }, () => setSyncStatus('Unable to load account progress. Reopen the app to retry.'))
  }, [uid])

  const writeRemote = useCallback((id: string, record?: RecordValue) => {
    const ref = firebase && doc(firebase.db, 'users', uid, 'progress', id)
    const write = !ref ? Promise.reject(new Error('Firebase is unavailable')) : record ? setDoc(ref, record) : deleteDoc(ref)
    void write.then(() => setWriteError(false), () => setWriteError(true))
    return write
  }, [uid])

  const saveAttempt = useCallback((attempt: Attempt) => {
    writeRemote(`attempt-${attempt.id}`, { kind: 'attempt', value: attempt })
  }, [writeRemote])

  const setRecent = useCallback((unitId: string, chapterId: string) => {
    writeRemote('recent', { kind: 'recent', value: { unitId, chapterId } })
  }, [writeRemote])

  const context: ProgressContext = {
    progress,
    syncStatus: writeError ? 'A progress change could not sync. Check your connection and try again.' : syncStatus,
    toggleChapter: id => writeRemote(`chapter-${encodeURIComponent(id)}`, progress.chapters.includes(id) ? undefined : { kind: 'chapter', value: id }),
    toggleDay: day => writeRemote(`day-${day}`, progress.days.includes(day) ? undefined : { kind: 'day', value: day }),
    toggleBookmark: id => writeRemote(`bookmark-${encodeURIComponent(id)}`, progress.bookmarks.includes(id) ? undefined : { kind: 'bookmark', value: id }),
    completePythonTask: id => writeRemote(`python-task-${id}`, { kind: 'python-task', value: id }),
    saveDayBook: (day, text) => writeRemote(`day-book-${day}`, text ? { kind: 'day-book', value: { day, text } } : undefined),
    saveItem: (id, item) => writeRemote(`saved-item-${id}`, { kind: 'saved-item', value: { ...item, id, updatedAt: Date.now() } }),
    removeItem: id => writeRemote(`saved-item-${id}`),
    setTheme: theme => writeRemote('appearance', { kind: 'appearance', value: theme }),
    saveAttempt, setRecent,
  }
  return <Context.Provider value={context}>{children}</Context.Provider>
}

function readCloudProgress(records: RecordValue[]): Progress {
  const current: Progress = { chapters: [], pythonTasks: [], days: [], dayBook: {}, bookmarks: [], savedItems: [], attempts: [] }
  for (const record of records) {
    switch (record.kind) {
      case 'chapter': current.chapters.push(record.value); break
      case 'python-task': current.pythonTasks.push(record.value); break
      case 'day': current.days.push(record.value); break
      case 'day-book': current.dayBook[record.value.day] = record.value.text; break
      case 'saved-item': current.savedItems.push(record.value); break
      case 'appearance': current.theme = record.value; break
      case 'training-buddy': current.trainingBuddy = record.value; break
      case 'bookmark': current.bookmarks.push(record.value); break
      case 'attempt': current.attempts.push(record.value); break
      case 'recent': current.recent = record.value; break
    }
  }
  current.attempts.sort((a, b) => b.date.localeCompare(a.date))
  current.savedItems.sort((a, b) => b.updatedAt - a.updatedAt || a.title.localeCompare(b.title))
  return current
}

export function useProgress() {
  const context = useContext(Context)
  if (!context) throw new Error('ProgressProvider is required')
  return context
}
