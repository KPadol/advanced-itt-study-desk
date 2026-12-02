import type { BadgeKind, Chapter, LabGroup, Question, StudyBlock, UnitContent } from '../types'
import { books } from '../book-sources'
import officialIndex from './official-index.json'
import officialQuestionText from './official-question-text.json'

type IndexId = keyof typeof officialIndex
type KeyRow = [string, string, number, string, number[], number[]?]
type Topic = [title: string, page: string, kind: BadgeKind, ...points: string[]]
type Practice = [prompt: string, correct: string, wrong1: string, wrong2: string, wrong3: string, explanation: string, page: string, trap?: string]
type ReferenceNote = { explanation: string; trap: string }
const printedQuestions: Record<IndexId, Record<string, Pick<Question, 'prompt' | 'options'>[]>> = officialQuestionText

export function steps(label: string, items: [string, string][]): LabGroup {
  return { label, items: items.map(([label, detail]) => ({ label, detail })) }
}

export function chapter(id: number, title: string, shortTitle: string, pages: string, memoryHook: string, topics: Topic[], labTitle: string, groups: LabGroup[], prompts?: string[]): Chapter {
  const blocks: StudyBlock[] = topics.map(([title, page, kind, ...points]) => ({ title, page, kind, points }))
  return { id: String(id), title, shortTitle, pages, summary: memoryHook, memoryHook, blocks, prompts, lab: { title: labTitle, kind: 'workflow', groups } }
}

export function practice(chapterId: number, items: Practice[]): Question[] {
  return items.map(([prompt, correct, wrong1, wrong2, wrong3, explanation, page, trap], i) => {
    const answer = (chapterId + i * 3) % 4
    const options = [wrong1, wrong2, wrong3]
    options.splice(answer, 0, correct)
    return { id: `${chapterId}-practice-${i+1}`, chapterId: String(chapterId), source: 'practice', prompt, answer, options, explanation, page, trap }
  })
}

export function unit(moduleId: keyof typeof books, title: string, chapters: Chapter[], practiceItems: Question[], bankId?: IndexId, notes: Record<string, ReferenceNote> = {}): UnitContent {
  const book = books[moduleId]
  const questions: Question[] = bankId ? (officialIndex[bankId] as KeyRow[]).flatMap(([chapterId, section, keyPage, keys, questionPages, keyPages]) => Array.from(keys, (letter, i) => {
    const number = i + 1
    const page = questionPages[i]
    const sourceKey = keyPages?.[i] ?? keyPage
    const note = notes[`${section}/${number}`]
    const text = printedQuestions[bankId][section][i]
    return {
      id: `${section.replace('Chapter ', 'ch-')}-textbook-${number}`,
      chapterId, source: 'textbook', ...text, answer: letter.charCodeAt(0) - 97,
      explanation: note?.explanation ?? `The ICAI answer key marks option ${letter.toUpperCase()}.`,
      page: String(page), trap: note?.trap,
      reference: { section, number, questionPage: page, keyPage: sourceKey },
    }
  })) : []
  return {
    chapters, questions: [...questions, ...practiceItems], sourceLabel: `ICAI Advanced ITT · Module ${moduleId} · ${title}`,
    sourceUrl: book.url, sourcePageOffset: book.pageOffset,
    answerNote: questions.length ? 'Textbook drills use the ICAI answer key and flag selected discrepancies. Original practice uses scenarios based on the unit.' : 'These original practice questions apply the unit’s concepts to short scenarios.',
  }
}
