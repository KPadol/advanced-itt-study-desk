export interface PracticeCase {
  id: string
  title: string
  page: number
  scenario: string
  data: { headers: string[]; rows: string[][] }
  tasks: { instruction: string; answer: string }[]
  descriptiveAnswers?: string[]
}

const documents = import.meta.glob<{ chapters: PracticeCase[] }>('./chapter-practice/*.json', {
  eager: true,
  import: 'default',
})

export function getPracticeCase(unitId: string, chapterId: string) {
  return documents[`./chapter-practice/${unitId}.json`]?.chapters.find(practice => practice.id === chapterId)
}
