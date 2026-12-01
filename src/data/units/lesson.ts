import type { BadgeKind, Chapter, LabGroup, Question, StudyBlock, UnitContent } from '../types'
import { books } from '../book-sources'
import officialIndex from './official-index.json'

type IndexId = keyof typeof officialIndex
type KeyRow = [string, string, number, string, number[], number[]?]
type Topic = [title: string, page: string, kind: BadgeKind, ...points: string[]]
type Practice = [prompt: string, correct: string, wrong1: string, wrong2: string, wrong3: string, explanation: string, page: string, trap?: string]
type ReferenceNote = { explanation: string; trap: string }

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
  const rows = bankId ? officialIndex[bankId] as KeyRow[] : []
  const questions: Question[] = rows.flatMap(([chapterId, section, keyPage, keys, questionPages, keyPages]) => Array.from(keys, (letter, i) => {
    const number = i + 1
    const page = questionPages[i]
    const sourceKey = keyPages?.[i] ?? keyPage
    const note = notes[`${section}/${number}`]
    return {
      id: `${section.replace('Chapter ', 'ch-')}-textbook-${number}`,
      chapterId, source: 'textbook', prompt: `${section} · Question ${number}`,
      options: ['Option A', 'Option B', 'Option C', 'Option D'], answer: letter.charCodeAt(0) - 97,
      explanation: note?.explanation ?? `The printed answer key gives ${letter.toUpperCase()}. Compare the question on p. ${page} with the key on p. ${sourceKey}.`,
      page: String(page), trap: note?.trap,
      reference: { section, number, questionPage: page, keyPage: sourceKey },
    }
  }))
  return {
    chapters, questions: [...questions, ...practiceItems], sourceLabel: `ICAI Advanced ITT · Module ${moduleId} · ${title}`,
    sourceUrl: book.url, sourcePageOffset: book.pageOffset,
    answerNote: questions.length ? 'Choose original practice to answer scenarios in the app, or open the ICAI PDF alongside a source-linked textbook drill. The drills score against the printed key and flag selected discrepancies.' : 'This unit’s source has workflows and practice tasks. The scored questions below are original scenarios based on the unit.',
  }
}
