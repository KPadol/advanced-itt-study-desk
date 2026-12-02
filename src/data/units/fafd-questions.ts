import type { Question } from '../types'
import officialQuestionText from './official-question-text.json'

type Entry = [prompt: string, options: string[], answer: number, explanation: string, page: string, trap?: string]

function bank(chapterId: string, source: Question['source'], entries: Entry[]): Question[] {
  return entries.map(([prompt, options, answer, explanation, page, trap], index) => ({
    id: `${chapterId}-${source}-${index + 1}`, chapterId, source, prompt, options, answer, explanation, page, trap,
  }))
}

type LinkedQuestion = [printedPage: number, answer: number, explanation: string, notesPage: string, trap?: string]
const printedQuestions: Record<string, Pick<Question, 'prompt' | 'options'>[]> = officialQuestionText['forensic-accounting']

function references(chapterId: string, entries: LinkedQuestion[]): Question[] {
  const section = `Chapter ${chapterId}`
  return entries.map(([questionPage, answer, explanation, page, trap], index) => ({
    id: `${chapterId}-textbook-${index + 1}`, chapterId, source: 'textbook',
    ...printedQuestions[section][index],
    answer, explanation, page, trap, reference: { section, number: index + 1, questionPage },
  }))
}

export const questions = [
  ...references('1', [
    [13, 3, 'Combine registration and insurance evidence with the vehicle lookup described later in this unit.', '11, 50', 'Chapter 4 supplies the Vahan reference. Vehicle registration alone cannot establish market value.'],
    [13, 2, 'Analysis of credit card statements includes the credit limit and issuer assessment.', '11'],
    [14, 3, 'The living-expense list expressly includes utilities and donations. The chapter treats investments and home improvements separately.', '10–11', 'Home repairs may be ordinary living costs, but are absent from the printed list.'],
    [14, 0, 'Subtract cash sources from cash uses to estimate available funds from unexplained sources.', '7–8'],
    [14, 0, 'Background, including relevant personal and family circumstances, is the first intelligence stage.', '12'],
  ]),
  ...references('2', [
    [30, 2, 'The study text identifies Insurance Act §33 as the investigation provision.', '17'],
    [30, 0, 'The study references are §68 for cash credits, §69 for investments, §69A for money and §69C for expenditure.', '17'],
    [30, 0, 'FAIS 140 directs work and evidence gathering through a hypothesis.', '18, 20–21'],
    [30, 0, 'The body lists all four factors affecting the extent of supervision.', '26', 'The nature and size of data is included alongside the entity, work and team factors.'],
    [30, 2, 'Under FAIS 360 the paramount duty is to the competent authority.', '26', 'Distinguish the authority receiving testimony from the stakeholder who appointed the professional.'],
  ]),
  ...references('3', [
    [38, 1, 'Ponzi schemes fund returns to earlier participants with later participants’ contributions.', '35'],
    [38, 0, 'The initiation fee and layered recruitment identify the pyramid structure.', '36'],
    [38, 1, 'Zauba Corp provides company information. Fraudfindr is listed as software alongside IDEA and Ocrolus.', '39, 49', 'This question draws on Chapter 4. The choice spells Fraudfindr differently.'],
  ]),
  ...references('4', [
    [51, 1, 'Guest access is sufficient for company master information. Registered access and fees apply to the filed documents described in the unit.', '42–44', 'Master data and document access have separate requirements.'],
    [51, 1, 'The text describes the search as possible with PAN or full GSTIN, with guest access.', '44, 46', 'Read the word sufficient carefully. A full GSTIN is one route.'],
  ]),
  ...references('5', [
    [56, 3, 'Capability adds the position, expertise and personal ability to carry out or conceal the fraud.', '54–55'],
    [56, 0, 'Separation of duties reduces the opportunity to execute and conceal a transaction alone.', '55'],
    [56, 0, 'Rationalisation is the individual’s justification. Incentive is the relevant pressure or motivation.', '52–53'],
  ]),
  ...bank('1', 'practice', [
    ['Baburao’s reconstructed gross income for FY 2019–20 is ₹38,05,140. Prior-period cash of ₹4,65,000 funded current spending and reported income was ₹23,17,621. What is the estimated unreported income?', ['₹14,87,519', '₹10,22,519', '₹23,17,621', '₹38,05,140'], 1, '₹38,05,140 − ₹4,65,000 − ₹23,17,621 = ₹10,22,519.', '4–5', 'Apply the prior-period cash hoard once. The unadjusted result is ₹14,87,519.'],
    ['Manavalan’s cash uses total ₹30,40,250 and his identified cash sources total ₹13,40,000. What are the estimated funds from unknown sources?', ['₹13,40,000', '₹30,40,250', '₹17,00,250', '₹16,15,250'], 2, 'Cash uses of ₹30,40,250 less sources of ₹13,40,000 equals ₹17,00,250.', '9'],
  ]),
  ...bank('2', 'practice', [
    ['An agency controls collection of the evidence on which the professional relies. Which standards should the professional connect?', ['FAIS 230 and 420', 'FAIS 240 and 510', 'FAIS 130 and 430', 'FAIS 310 and 610'], 1, 'FAIS 240 asks the professional to disclose agency-controlled collection and reliance in line with FAIS 510.', '22, 28', 'FAIS 230 applies to an expert’s work, a separate scenario.'],
    ['For how long should evidence be preserved under the textbook discussion of FAIS 320?', ['Until the report is issued', 'Until the engagement letter expires', 'Until all legal proceedings conclude', 'Until the first hearing'], 2, 'The textbook explicitly says to preserve evidence through the conclusion of all legal proceedings.', '24'],
  ]),
  ...bank('3', 'practice', [
    ['Recognising a sale while the goods are on consignment is listed under which scheme?', ['Time manipulation', 'Incentive', 'Liability omission', 'Initiation fee'], 0, 'Revenue recognised too early is a timing issue.', '33'],
    ['An initial ₹1,00,000 investment promises 20%. A new investor contributes ₹1,00,000. What is the funding gap if only that new contribution is available?', ['₹0', '₹1,20,000', '₹1,00,000', '₹20,000'], 3, 'The promised payout is ₹1,20,000, leaving a ₹20,000 gap.', '35', 'The printed illustration has a malformed payout figure and a confusing attribution of the funds. Compute the payout and eligible funding independently.'],
  ]),
  ...bank('4', 'practice', [
    ['What does the 81.87% jewellery-case ratio measure?', ['Customers purchasing on credit', 'Receivables as a share of revenue from operations', 'Revenue collected in cash', 'Confirmed fake sales'], 1, 'The numerator is trade receivables and the denominator is revenue from operations.', '46–47', 'A stock-to-flow ratio cannot establish the proportion of customers using credit or prove fraud.'],
    ['Which records can help validate suspected ghost employees in the ICAI example?', ['Vehicle RC', 'PF records', 'Credit card limit', 'GST filing history'], 1, 'The text points to PF records to corroborate employee status in the cash-paid payroll example.', '49–50'],
  ]),
  ...bank('5', 'practice', [
    ['The directors say that manipulating quarterly numbers is common practice. Which factor does that illustrate?', ['Capability', 'Opportunity', 'Rationalisation', 'Incentive'], 2, 'The directors justify their actions by telling themselves others do the same.', '53–54'],
    ['Which control primarily reduces opportunity before a fraud occurs?', ['Periodic investigation after an allegation', 'Segregation of duties', 'Recalculate a confirmed loss', 'Study the stock price after publication'], 1, 'Split key duties so one employee cannot carry out the whole process unaided.', '55'],
  ]),
]
