import type { Question } from './types'
import { questions } from './units/fafd-questions'

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const roomPattern = /^[A-HJ-NP-Z2-9]{8}$/

export function newRoomCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), value => alphabet[value & 31]).join('')
}

export function duelQuestions(code: string): Question[] {
  let seed = 2166136261
  for (const char of code) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619)
  return ['1', '2', '3', '4', '5'].map(chapter => {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0
    const pool = questions.filter(question => question.chapterId === chapter)
    return pool[(seed >>> 0) % pool.length]
  })
}
