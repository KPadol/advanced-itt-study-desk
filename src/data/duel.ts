import type { Question } from './types'
import { liveUnits } from './syllabus-registry'
import { mockPool } from './mock-pool'

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const roomPattern = /^[A-HJ-NP-Z2-9]{8}$/

export function newRoomCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), value => alphabet[value & 31]).join('')
}

export const duelDecks = [
  { id: 'syllabus-v1', label: 'Both modules' },
  { id: 'module-1-v1', label: 'Module 1' },
  { id: 'module-2-v1', label: 'Module 2' },
  { id: 'fafd-v1', label: 'Forensic Accounting' },
] as const

export function duelQuestions(code: string, deck: string): Question[] {
  let seed = 2166136261
  for (const char of `${code}/${deck}`) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619)
  const pool = deck === 'fafd-v1' ? [...(liveUnits[0].content?.questions.filter(question => question.source === 'practice') ?? [])]
    : mockPool.filter(question => deck === 'syllabus-v1' || deck === `module-${question.sourceModule}-v1`)
  const selected: Question[] = []
  for (let i = 0; i < 5 && pool.length > 0; i++) {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0
    selected.push(pool.splice((seed >>> 0) % pool.length, 1)[0])
  }
  return selected
}
