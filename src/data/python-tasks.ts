export type PythonValue = null | boolean | number | string | PythonValue[] | { [key: string]: PythonValue }
export type PythonTrial = { input?: PythonValue; expected: PythonValue }
export const taskLevels = ['Beginner', 'Level 2', 'Level 3', 'Level 4', 'Max'] as const
export type TaskLevel = typeof taskLevels[number]

type TaskTemplate = {
  id: string
  title: string
  instruction: string
  trial: (seed: number) => PythonTrial
}

export type PythonTask = {
  id: string
  title: string
  instruction: string
  level: TaskLevel
  trials: PythonTrial[]
  code: string
}

const sum = (items: number[]) => items.reduce((total, value) => total + value, 0)
const rounded = (value: number) => Number(value.toFixed(2))
const trial = (input: PythonValue, expected: PythonValue): PythonTrial => ({ input, expected })

const beginner: TaskTemplate[] = [
  { id: 'gross-invoice', title: 'Invoice total', instruction: 'Add the stated tax percentage to the net invoice. Print the gross invoice amount in rupees.',
    trial: n => { const net = 1200 + 100 * n; const rate = 12 + 2 * (n % 3); return trial({ net, rate }, rounded(net * (100 + rate) / 100)) } },
  { id: 'withholding', title: 'Net vendor payment', instruction: 'Subtract withholding computed as gross × stated percentage ÷ 100. Print the net amount in rupees.',
    trial: n => { const gross = 10000 + 500 * n; const rate = 2 + n % 4; return trial({ gross, rate }, gross * (100 - rate) / 100) } },
  { id: 'gross-profit', title: 'Gross profit', instruction: 'Print sales less cost of goods sold.',
    trial: n => { const sales = 50000 + 400 * n; const cost = 32000 + 300 * n; return trial({ sales, cost }, sales - cost) } },
  { id: 'straight-line', title: 'Straight-line depreciation', instruction: 'Print annual depreciation. Subtract residual value from cost and divide by useful life in years.',
    trial: n => { const years = 4 + n % 4; const residual = 5000; const cost = residual + years * (12000 + n * 250); return trial({ cost, residual, years }, (cost - residual) / years) } },
  { id: 'exchange', title: 'Translate a receivable', instruction: 'Print the rupee equivalent using the supplied rupees-per-unit exchange rate.',
    trial: n => { const foreign_amount = 250 + 12 * n; const rupees_per_unit = 81 + n % 7; return trial({ foreign_amount, rupees_per_unit }, foreign_amount * rupees_per_unit) } },
  { id: 'working-capital', title: 'Working capital', instruction: 'Print current assets minus current liabilities. A negative result is possible.',
    trial: n => { const assets = 95000 + 1200 * n; const liabilities = 80000 + 3200 * n; return trial({ assets, liabilities }, assets - liabilities) } },
  { id: 'materiality', title: 'Materiality screen', instruction: 'Print True if the absolute error is at least the threshold. Otherwise print False.',
    trial: n => { const error = (n % 2 ? -1 : 1) * (5000 + n % 6 * 500); const threshold = 6500; return trial({ error, threshold }, Math.abs(error) >= threshold) } },
  { id: 'margin', title: 'Gross margin percentage', instruction: 'Print gross profit as a percentage of revenue, rounded to two decimal places.',
    trial: n => { const revenue = 50000 + n * 1375; const cost = 28000 + 721 * n; return trial({ revenue, cost }, rounded(100 * (revenue - cost) / revenue)) } },
]

const level2: TaskTemplate[] = [
  { id: 'receipts-total', title: 'Total daily receipts', instruction: 'Add every amount in the receipts list and print the total.',
    trial: n => { const receipts = [1200 + n * 25, 360 + n * 14, 2120 - n * 19, 890 + n * 7]; return trial({ receipts }, sum(receipts)) } },
  { id: 'invoice-flags', title: 'Invoices over approval limit', instruction: 'Print a list of amounts strictly above the approval limit, preserving their input order.',
    trial: n => { const limit = 10000; const amounts = [9600 + n * 75, 11000 + n * 100, 5000, 10130 - n * 30]; return trial({ limit, amounts }, amounts.filter(x => x > limit)) } },
  { id: 'duplicate-ids', title: 'Duplicate invoice register', instruction: 'Print each invoice ID appearing more than once. Return unique IDs sorted alphabetically.',
    trial: n => { const a = `INV-${110 + n}`; const b = `INV-${240 + n}`; const ids = [b, a, 'INV-090', b, a, n % 2 ? a : 'INV-095']; return trial({ ids }, [a, b]) } },
  { id: 'reconcile-pairs', title: 'Receipt matching gaps', instruction: 'Each row has [invoiced, received]. Print the unpaid amount for each row in the original order.',
    trial: n => { const rows = [[850 + n, 750], [2500 + n * 10, 1000], [710, 710]]; return trial({ rows }, rows.map(([a, b]) => a - b)) } },
  { id: 'status-count', title: 'Count unresolved review items', instruction: 'Print the number of items with status open or review. Compare the statuses case-insensitively.',
    trial: n => { const statuses = ['Review', 'CLEARED', ...Array.from({ length: n % 6 }, () => 'Open'), 'Closed']; return trial({ statuses }, 1 + n % 6) } },
  { id: 'cash-replay', title: 'Closing bank balance', instruction: 'Apply debits to reduce, and credits to increase, the opening cash balance. Print the closing balance.',
    trial: n => { const opening = 900 + n * 100; const debits = [250 + n, 500]; const credits = [400, 900 - n]; return trial({ opening, debits, credits }, opening - sum(debits) + sum(credits)) } },
  { id: 'oldest-due', title: 'Earliest unpaid due date', instruction: 'Each row has [invoice ID, due date, paid]. Print the earliest unpaid date as YYYY-MM-DD.',
    trial: n => { const day = String(10 + n).padStart(2, '0'); const rows: PythonValue[] = [['A', '2025-06-01', true], ['B', `2025-06-${day}`, false], ['C', '2025-07-03', false]]; return trial({ rows }, `2025-06-${day}`) } },
  { id: 'retail-discounts', title: 'Apply an item discount', instruction: 'Every item over the given threshold receives 10% off. Print the adjusted amounts in input order.',
    trial: n => { const threshold = 1000; const prices = [700 + n * 45, 1050 + n * 10, 1520, 450]; return trial({ threshold, prices }, prices.map(x => x > threshold ? rounded(x * 0.9) : x)) } },
]

const level3: TaskTemplate[] = [
  { id: 'vendor-summary', title: 'Group expenditure by vendor', instruction: 'Each row is [vendor, amount]. Print a dictionary of total amounts by vendor.',
    trial: n => { const amounts = [2000 + n * 10, 1200 + n * 100, 430 + n * 20]; return trial({ rows: [['Cedar', amounts[0]], ['Apex', amounts[1]], ['Cedar', amounts[2]]] }, { Cedar: amounts[0] + amounts[2], Apex: amounts[1] }) } },
  { id: 'audit-ranking', title: 'Rank exception amounts', instruction: 'Sort IDs by amount descending, with alphabetical IDs breaking ties. Print the top two IDs as a list.',
    trial: n => { const leader = n % 2 ? 'A-18' : 'A-16'; const rows = [['A-17', 500], ['A-18', leader === 'A-18' ? 820 + n : 500], ['A-16', leader === 'A-16' ? 820 + n : 500]]; return trial({ rows }, [leader, leader === 'A-18' ? 'A-16' : 'A-17']) } },
  { id: 'ageing', title: 'Age unpaid receivables', instruction: 'Rows are [days overdue, balance]. Print totals for buckets current (days ≤ 0), d1_30 (1–30) and d31_plus (31+). Use these names as dictionary keys.',
    trial: n => { const rows = [[-2, 100 + n], [12, 200 + 3 * n], [30, 150], [31 + n, 600 + 2 * n]]; return trial({ rows }, { current: 100 + n, d1_30: 350 + 3 * n, d31_plus: 600 + 2 * n }) } },
  { id: 'consolidation', title: 'Eliminate intragroup balances', instruction: 'Print group sales after removing each intragroup sale once. Other sales remain.',
    trial: n => { const entities = [51000 + n * 75, 74000 - 20 * n, 12000 + 700 * n]; const intercompany = [2000 + n * 20, 6700 - 120 * n]; return trial({ entities, intercompany }, sum(entities) - sum(intercompany)) } },
  { id: 'weighted-cost', title: 'Weighted average unit cost', instruction: 'Rows are [units received, cost per unit]. Print total cost divided by total units, rounded to two decimals.',
    trial: n => { const rows = [[12 + n, 36], [25, 38 + n], [18, 42]]; return trial({ rows }, rounded(sum(rows.map(([q, p]) => q * p)) / sum(rows.map(([q]) => q)))) } },
  { id: 'supplier-join', title: 'Find missing vendor master records', instruction: 'Print sorted unique vendor IDs from the invoices that are absent from the approved master.',
    trial: n => { const master = ['V-04', 'V-09']; const out = [`V-${30 + n}`, `V-${60 + n}`]; return trial({ master, invoice_vendor_ids: [out[1], 'V-04', out[0], out[1], 'V-09'] }, out) } },
  { id: 'amount-cleanup', title: 'Clean ledger amounts', instruction: 'Remove blanks, strip comma separators, and treat parentheses as negatives. Print the aggregate of the remaining amounts.',
    trial: n => { const values = ['1,200', '', `(${110 + n})`, ' 2,100 ', String(n * 10)]; return trial({ values }, 3300 - 110 - n + n * 10) } },
  { id: 'median-expense', title: 'Median expense size', instruction: 'Print the median expense amount. For an even number of amounts, average the two middle values after sorting.',
    trial: n => { const values = [400 + n, 100, 290 - n, 200 + 2 * n]; if (n % 2) values.push(250); const s = [...values].sort((a, b) => a - b); const mid = Math.floor(s.length / 2); return trial({ amounts: values }, s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2) } },
]

const level4: TaskTemplate[] = [
  { id: 'fifo', title: 'FIFO inventory issue cost', instruction: 'Purchase layers are [quantity, unit cost] in oldest-first order. Issue the requested units using FIFO. Print the cost of the issue.',
    trial: n => { const layers = [[10 + n, 72], [20, 78 + n % 5], [12, 85]]; const quantity = 18 + n; return trial({ layers, quantity }, layers[0][0] * 72 + 8 * layers[1][1]) } },
  { id: 'discounted-cash', title: 'Net present value', instruction: 'Year 1 is the first inflow. Discount inflows by (1 + rate/100) raised to the year, subtract the initial outlay, and print NPV rounded to two decimals.',
    trial: n => { const outlay = 11000 + 250 * n; const rate = 6 + n % 5; const inflows = [4500 + n * 120, 4800, 5100 - n * 45]; return trial({ outlay, rate, inflows }, rounded(sum(inflows.map((p, i) => p / (1 + rate / 100) ** (i + 1))) - outlay)) } },
  { id: 'marginal-bands', title: 'Apply progressive practice rates', instruction: 'Each band has [finite width, percentage]. Fill bands in order, then apply the remainder rate to any unallocated income. Print the total charge.',
    trial: n => { const income = 55000 + 2500 * n; const bands = [[30000, 0], [30000, 10]]; const remainder_rate = 20; return trial({ income, bands, remainder_rate }, Math.max(0, Math.min(30000, income - 30000)) * 0.1 + Math.max(0, income - 60000) * 0.2) } },
  { id: 'amortised-loan', title: 'Debt principal roll-forward', instruction: 'Interest each period is opening principal × stated period rate. The rest of each payment repays principal. Print closing principal rounded to two decimals.',
    trial: n => { const opening = 50000 + n * 500; const rate = 1; const payments = [3900 + n * 10, 4100, 4000]; return trial({ opening, rate, payments }, rounded(payments.reduce((p, payment) => p * (1 + rate / 100) - payment, opening))) } },
  { id: 'lc-nrv', title: 'Lower of cost and NRV', instruction: 'Each inventory row is [units, unit cost, unit NRV]. Value each item at the lower unit figure, then print the total inventory value.',
    trial: n => { const rows = [[10 + n, 120, 110], [6, 180, 195 - n], [7, 60 + n, 50]]; return trial({ rows }, sum(rows.map(([q, c, v]) => q * Math.min(c, v)))) } },
  { id: 'supplier-tolerance', title: 'Three-way match exceptions', instruction: 'Rows are [ID, ordered units, received units, invoiced units, PO unit price, invoice unit price]. Flag whenever bill units exceed received or ordered, or absolute price variance exceeds tolerance. Print sorted flagged IDs.',
    trial: n => { const tolerance = 3; const rows: PythonValue[] = [['I1', 10, 8, 9, 200, 200], ['I2', 10, 10, 10, 100, 100 + n % 6], ['I3', 10, 8, 7, 100, 100]]; return trial({ tolerance, rows }, n % 6 > 3 ? ['I1', 'I2'] : ['I1']) } },
  { id: 'control-measures', title: 'Reconcile debit and credit controls', instruction: 'Rows are [account, debit, credit]. Print a dictionary of non-zero account net debits only.',
    trial: n => { const rows: PythonValue[] = [['cash', 1000 + n * 5, 0], ['sales', 0, 1000 + n * 5], ['suspense', 40, 0], ['suspense', 0, 40]]; return trial({ rows }, { cash: 1000 + n * 5, sales: -(1000 + n * 5) }) } },
  { id: 'outlier-iqr', title: 'Screen using an IQR fence', instruction: 'Use the supplied Q1 and Q3. Print amounts strictly above Q3 + 1.5 × (Q3 − Q1), preserving input order.',
    trial: n => { const q1 = 20 + n; const q3 = 30 + n; const amounts = [15, 80 - n, 44 + n, 31 + n, 60]; return trial({ q1, q3, amounts }, amounts.filter(x => x > q3 + 1.5 * (q3 - q1))) } },
]

const max: TaskTemplate[] = [
  { id: 'bank-recon', title: 'Reconcile two bank balances', instruction: 'Add deposits in transit to statement balance and subtract outstanding cheques. Separately deduct bank fees from book balance and add interest. Print statement_adjusted, book_adjusted and difference (statement less books) as a dictionary.',
    trial: n => { const statement = 50000 + 700 * n, books = 52850 + 450 * n, deposits = 6200, cheques = 3150 + 200 * n, fees = 550, interest = 400; const a = statement + deposits - cheques, b = books - fees + interest; return trial({ statement, books, deposits, cheques, fees, interest }, { statement_adjusted: a, book_adjusted: b, difference: a - b }) } },
  { id: 'covenant', title: 'Debt covenant stress case', instruction: 'Calculate leverage = debt ÷ EBITDA. Calculate stressed leverage after applying the stated EBITDA reduction. Print baseline and stressed rounded to two decimals and breach (True if unrounded stressed leverage exceeds limit).',
    trial: n => { const debt = 500000 + 18000 * n, ebitda = 210000, haircut_percent = 9 + n % 14, limit = 3; const stressed = debt / (ebitda * (100 - haircut_percent) / 100); return trial({ debt, ebitda, haircut_percent, limit }, { baseline: rounded(debt / ebitda), stressed: rounded(stressed), breach: stressed > limit }) } },
  { id: 'cash-forecast', title: 'Rolling cash forecast', instruction: 'Rows are monthly [cash inflows, cash outflows]. Apply them in order to the opening balance. Print closing balances and the 1-based first month below the reserve (0 if none), in a dictionary with keys balances and first_breach.',
    trial: n => { const opening = 4100 + 130 * n, reserve = 3000, rows = [[910, 1575], [800, 1560 + n * 150], [2220, 950]]; let cash = opening; const balances = rows.map(([a, b]) => cash += a - b); return trial({ opening, reserve, rows }, { balances, first_breach: balances.findIndex(x => x < reserve) + 1 }) } },
  { id: 'expected-credit', title: 'Expected credit loss workpaper', instruction: 'Rows are [exposure, probability of default %, loss given default %]. Multiply the three with rates divided by 100. Print per-account losses and their total as keys losses and total rounded to two decimals.',
    trial: n => { const rows = [[12000 + 500 * n, 4, 35], [30000 - 500 * n, 12, 45 + n], [60000, 2, 22]]; const losses = rows.map(([e, p, l]) => rounded(e * p * l / 10000)); return trial({ rows }, { losses, total: rounded(sum(losses)) }) } },
  { id: 'forecast-sensitivity', title: 'Profit sensitivity table', instruction: 'For each price change percentage, adjust the starting price and keep unit quantity and variable cost per unit fixed. Subtract fixed costs. Print profits in input order rounded to two decimals.',
    trial: n => { const units = 700 + n * 30, price = 100 + 2 * n, variable = 52 + n, fixed = 25000, changes = [-12, 0, 8]; return trial({ units, price, variable, fixed, changes }, changes.map(p => rounded(units * (price * (1 + p / 100) - variable) - fixed))) } },
  { id: 'capex-rollforward', title: 'Fixed asset roll-forward', instruction: 'For each class calculate closing gross cost and closing accumulated depreciation using additions, disposals, current depreciation and depreciation removed on disposal. Print the closing net carrying value for each class in a dictionary.',
    trial: n => { const classes = { Plant: [4500 + n * 120, 1100, 1300, 500, 400 + n, 80], IT: [2000, 600 + n * 40, 710, 200, 350, 210] }; const closing = Object.fromEntries(Object.entries(classes).map(([key, [gross, adds, accum, disposals, depr, removed]]) => [key, gross + adds - disposals - accum - depr + removed])); return trial({ column_order: ['opening gross', 'additions', 'opening accumulated depreciation', 'gross disposals', 'current depreciation', 'depreciation removed'], classes }, closing) } },
  { id: 'benford-screen', title: 'Leading-digit screening', instruction: 'Ignore zero amounts and signs. Count amounts beginning with 1 and print a dictionary with count and share (percentage to two decimals). This is a screening statistic for the synthetic sample.',
    trial: n => { const amounts = [109 + n, 605, -159 - n * 18, 208 + 2 * n, 0, n % 2 ? 801 : 1040]; const valid = amounts.filter(Boolean); const count = valid.filter(x => String(Math.abs(x)).startsWith('1')).length; return trial({ amounts }, { count, share: rounded(100 * count / valid.length) }) } },
  { id: 'monthly-close', title: 'Choose close exceptions', instruction: 'Rows are [ID, risk flag, absolute variance, days unresolved]. Keep high-risk entries or items with variance at least the limit and days greater than the deadline. Sort selected IDs by variance descending, then alphabetically.',
    trial: n => { const limit = 120, deadline = 7; const rows: [string, boolean, number, number][] = [['X4', true, 80 + n, 1], ['X1', false, 220, 10], ['X3', false, 140 + n, 6], ['X2', n % 2 === 0, 220, 7]]; const sorted = rows.filter(([, high, variance, days]) => high || (variance >= limit && days > deadline)).sort(([a, , x], [b, , y]) => y - x || a.localeCompare(b)); return trial({ limit, deadline, rows }, sorted.map(row => row[0])) } },
]

const themes = ['Apex Stores', 'Cedar Works', 'Harbour Foods', 'Indus Textiles', 'Maple Services', 'Riverbank Tools']
const groups = [beginner, level2, level3, level4, max]
export const pythonTasks: PythonTask[] = groups.flatMap((templates, level) => templates.flatMap(template => themes.map((theme, index) => ({
  id: `${template.id}-${index + 1}`,
  title: `${template.title} · ${theme}`,
  instruction: template.instruction,
  level: taskLevels[level],
  trials: [template.trial(index + 1), template.trial(index + 8), template.trial(index + 11)],
  code: 'import json\n\ndata = json.loads(input())\n\n# Write your solution and print the result.\n',
}))))
