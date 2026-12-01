export interface MoneyLine { label: string; value: number }

const periods = ['2019–20', '2020–21', '2021–22']
const balances = (assets: number[], liabilities: number[], spending: number[], reported: number[], hoarded = [0, 0, 0]) => periods.map((period, i) => ({
  period, amounts: [assets[i], liabilities[i], assets[i + 1], liabilities[i + 1], spending[i], hoarded[i], reported[i]],
}))

export const netWorthCases = [
  { title: 'Mr and Mrs Baburao', page: '4–5', detail: 'The PDF gives an opening net worth of ₹31,15,911 and illustrates a prior-period cash hoard of ₹2,15,000 + ₹1,35,000 + ₹1,15,000. Apply it once, in 2019–20. The opening case supplies net worth directly, so enter it as the net opening amount.',
    periods: balances([3115911, 7821058, 15936150, 27156125], [0, 2111147, 4722164, 6815280], [1211140, 4615235, 6873112], [2317621, 6428636, 9746333], [465000, 0, 0]) },
  { title: 'Mr Pillechan', page: '5–6', detail: 'Problem 1 uses four balance dates. The prior closing net worth becomes the next opening net worth. The question gives no cash hoard.',
    periods: balances([72161000, 131025610, 281501200, 441175160], [20620000, 47111200, 98121670, 131216100], [4715300, 6712350, 8121520], [23176210, 74286360, 87463330]) },
]

export const netWorthLabels = ['Opening assets or net opening amount', 'Opening liabilities', 'Closing assets', 'Closing liabilities', 'Personal and family spending', 'Prior-period cash hoarded', 'Income reported']

export function calculateNetWorth(amounts: number[]) {
  const [openingAssets, openingLiabilities, closingAssets, closingLiabilities, spending, hoarded, reported] = amounts
  const opening = openingAssets - openingLiabilities
  const closing = closingAssets - closingLiabilities
  const change = closing - opening
  const gross = change + spending
  const adjustedGross = gross - hoarded
  return { opening, closing, change, gross, adjustedGross, unreported: adjustedGross - reported }
}

function lines(values: [string, number][]): MoneyLine[] {
  return values.map(([label, value]) => ({ label, value }))
}

export const expenditureCases = [
  { title: 'Mr Thalathil Dinesan', page: '7–8', sources: lines([['Opening bank balance', 35000], ['Salary received', 865000], ['Interest and dividends', 39000], ['Lottery and other income', 25000], ['Rental income', 180000]]), uses: lines([['Closing bank balance', 65000], ['Car', 825000], ['Credit card payments', 360000], ['Property', 2350000], ['Shares', 1015000], ['Jewels', 815000], ['Other expenses', 265000]]) },
  { title: 'Mr Manavalan', page: '9', sources: lines([['Opening bank balance', 85000], ['Salary received', 840000], ['Honorarium for motivational sessions', 415000]]), uses: lines([['Closing bank balance', 375250], ['Rent', 180000], ['Holiday trip to Thailand', 425000], ['Diamond given to Mr Dharmendra at his wedding', 935000], ['Credit card payments', 1125000]]) },
]

export const ratioCases = [
  { period: '2016–17', receivables: 8567.01, sales: 10464.76 },
  { period: '2015–16', receivables: 6910.14, sales: 10750.72 },
]
