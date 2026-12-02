export type CardVisual = { cardIndex: number } & (
  | { kind: 'flow'; steps: { label: string; detail: string }[] }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | { kind: 'recall'; question: string; answer: string }
  | { kind: 'points'; items: string[] }
  | { kind: 'bars'; caption: string; bars: { label: string; percent: number }[] }
)

export interface ChapterStudy {
  id: string
  overview: string
  cards: { title: string; page: number; points: string[] }[]
  sheet: { title: string; lines: string[] }[]
  visuals?: CardVisual[]
}

const documents = import.meta.glob<{ chapters: ChapterStudy[] }>('./chapter-study/*.json', {
  eager: true,
  import: 'default',
})

export function getChapterStudy(unitId: string, chapterId: string) {
  return documents[`./chapter-study/${unitId}.json`]?.chapters.find(chapter => chapter.id === chapterId)
}
