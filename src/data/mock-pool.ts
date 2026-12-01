import { liveUnits } from './syllabus-registry'
import type { Question } from './types'

const applied: Question[] = [
  { id: 'mixed-custody', chapterId: '5', source: 'practice', sourceModule: '1', page: '113–119', prompt: 'Two analysts have matching SHA-256 digests but the evidence transfer has no signature or timestamp. What remains unproven?', options: ['The hash algorithm’s family', 'A complete chain of custody', 'That the two byte sequences match', 'Which digest is longer'], answer: 1, explanation: 'Matching hashes support data integrity. The custody record separately establishes control, transfers and timing.' },
  { id: 'mixed-roi', chapterId: '2', source: 'practice', sourceModule: '1', page: '212–214', prompt: 'A bot releases ₹90,000 of annual labour cost and costs ₹30,000 per year to run. Setup costs ₹120,000. What is the simple payback under those assumptions?', options: ['6 months', '12 months', '18 months', '24 months'], answer: 3, explanation: 'Annual net benefit is ₹60,000. Setup cost divided by that annual benefit gives two years.' },
  { id: 'mixed-match', chapterId: '1', source: 'practice', sourceModule: '1', page: '225–240', prompt: 'An order for 90 units is fully received. The unit price on the invoice is ₹212, compared with ₹200 on the order. What price variance should a percentage tolerance check use?', options: ['₹12 as 12%', '2%', '6%', '0% because receipt matched'], answer: 2, explanation: 'Use the purchase order price as the base. (212 − 200) ÷ 200 = 0.06, or 6%.' },
  { id: 'mixed-d365', chapterId: '6', source: 'practice', sourceModule: '1', page: '405–408', prompt: 'A simplified budget policy subtracts actuals and open commitments. Budget is ₹500,000, actuals ₹330,000 and remaining open commitments ₹70,000. What is available?', options: ['₹100,000', '₹170,000', '₹400,000', '₹900,000'], answer: 0, explanation: 'On the stated policy, ₹500,000 − ₹330,000 − ₹70,000 gives ₹100,000.' },
  { id: 'mixed-knime', chapterId: '3', source: 'practice', sourceModule: '2', page: '387–393', prompt: 'A KNIME workflow joins an invoice table to a vendor table, preserving all invoice rows. Which rows should an auditor examine to detect missing master data?', options: ['Rows with the earliest dates only', 'Rows with all columns selected', 'Rows with a null matching vendor field from the right table', 'Rows excluded from the original invoice table'], answer: 2, explanation: 'A left join preserves invoices with missing vendor matches and leaves the right-hand fields empty.' },
  { id: 'mixed-report', chapterId: '5', source: 'practice', sourceModule: '2', page: '291–298', prompt: 'Two departments may see only their respective cost data. Which route preserves controlled access for a shared report?', options: ['Publish to web', 'A governed Service app with tested access rules', 'An unrestricted Excel export', 'A public PDF link'], answer: 1, explanation: 'A permissioned Service path can keep access and row-level rules tied to identity.' },
]

export const mockPool: Question[] = [
  ...liveUnits.flatMap(unit => (unit.content?.questions ?? []).filter(question => question.source === 'practice').map(question => ({ ...question, id: `${unit.id}/${question.id}`, sourceModule: unit.moduleId as '1' | '2' }))),
  ...applied,
]

export function sampleQuestions<T>(pool: readonly T[], count: number) {
  const questions = [...pool]
  for (let i = questions.length - 1; i > 0; i--) {
    const selected = Math.floor(Math.random() * (i + 1))
    ;[questions[i], questions[selected]] = [questions[selected], questions[i]]
  }
  return questions.slice(0, count)
}

export function mockQuestions(count: number) {
  return sampleQuestions(mockPool, count)
}
