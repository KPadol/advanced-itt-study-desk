export type BadgeKind = 'rule' | 'alert' | 'workflow' | 'trap'

export interface StudyBlock {
  kind: BadgeKind
  title: string
  points: string[]
  page: string
}

export interface LabGroup {
  label: string
  items: { label: string; detail: string }[]
}

export interface Chapter {
  id: string
  title: string
  shortTitle: string
  summary: string
  pages: string
  memoryHook?: string
  prompts?: string[]
  blocks: StudyBlock[]
  lab: { title: string; kind: BadgeKind; groups: LabGroup[] }
}

export interface Question {
  id: string
  chapterId: string
  source: 'textbook' | 'practice'
  prompt: string
  options: string[]
  answer: number
  explanation: string
  page: string
  trap?: string
  reference?: { section: string; number: number; questionPage: number; keyPage?: number }
  sourceModule?: '1' | '2'
}

export interface UnitContent {
  chapters: Chapter[]
  questions: Question[]
  sourceLabel: string
  sourceUrl: string
  sourcePageOffset?: number
  answerNote: string
}

export interface Unit {
  id: string
  moduleId: string
  number: number
  title: string
  description: string
  icon: 'forensic' | 'shield' | 'robot' | 'database' | 'layers' | 'chart' | 'code' | 'workflow'
  keywords: string[]
  content?: UnitContent
}
