import type { PythonTrial } from './python-tasks'

export const pythonChallenges: { id: string; title: string; instruction: string; code: string; trials?: PythonTrial[] }[] = [
  {
    id: 'net-worth', title: 'Recover the missing income',
    instruction: 'Baburao used ₹4,65,000 saved in earlier years. Update cash_hoard, run the workpaper and check the result.',
    trials: [{ expected: 1022519 }],
    code: `# Baburao workpaper · FY 2019–20
opening_net_worth = 3_115_911
closing_net_worth = 5_709_911
family_spending = 1_211_140
reported_income = 2_317_621
cash_hoard = 0  # Enter the amount from earlier years

gross_income = closing_net_worth - opening_net_worth + family_spending
unreported_income = gross_income - cash_hoard - reported_income
print(unreported_income)`,
  },
  {
    id: 'expenses', title: 'Trace unexplained expenditure',
    instruction: 'Fix the cash sources so the list includes Manavalan’s ₹85,000 opening bank balance. Then check estimated_funds.',
    trials: [{ expected: 1700250 }],
    code: `# Manavalan · FY 2022–23
sources = [840_000, 415_000]  # Salary and honorarium
uses = [375_250, 180_000, 425_000, 935_000, 1_125_000]

estimated_funds = sum(uses) - sum(sources)
print(estimated_funds)`,
  },
  {
    id: 'invoices', title: 'Catch a duplicate invoice',
    instruction: 'Build a sorted list of IDs that appear more than once. There are two repeat IDs in this sample.',
    trials: [{ expected: ["INV-102", "INV-103"] }],
    code: `from collections import Counter

invoice_ids = ["INV-102", "INV-101", "INV-103", "INV-102", "INV-103"]
counts = Counter(invoice_ids)
duplicate_ids = []  # Use counts.items() to find repeats

print(duplicate_ids)`,
  },
  {
    id: 'collections', title: 'Python · Compare collections',
    instruction: 'Use a set to remove duplicate vendor IDs, then convert back to a sorted list. Inspect how the original list, tuple and dictionary behave.',
    trials: [{ expected: ["APEX", "BRIGHT", "CEDAR"] }],
    code: `vendors = ["APEX", "BRIGHT", "APEX", "CEDAR"]
snapshot = tuple(vendors)
terms = {"APEX": 30, "BRIGHT": 45, "CEDAR": 30}
unique_vendors = []  # Build the sorted list using set(vendors)

print(unique_vendors)`,
  },
  {
    id: 'pandas-ledger', title: 'Python · Pandas ledger and IQR',
    instruction: 'Use .loc to retrieve amount for row label 103 and .iloc to retrieve the first vendor. Complete the grouped totals after excluding blank amounts.',
    trials: [{ expected: { label_amount: 5000, first_vendor: "Apex", totals: { Apex: 17500, Bright: 8300 } } }],
    code: `import numpy as np
import pandas as pd

ledger = pd.DataFrame({"vendor": ["Apex", "Bright", "Apex", "Cedar"],
                       "amount": [12500, 8300, 5000, np.nan]},
                      index=[101, 102, 103, 104])
label_amount = 0  # ledger.loc[...]
first_vendor = ""  # ledger.iloc[...]
totals = {}  # Drop missing amount; group by vendor and sum

print({"label_amount": label_amount, "first_vendor": first_vendor, "totals": totals})`,
  },
  {
    id: 'classification', title: 'Python · Classify payment exceptions',
    instruction: 'Test a simple classifier on held-out records. Change the threshold so it is 100% correct on this small synthetic holdout, then describe why that is still weak evidence.',
    trials: [{ expected: 1 }],
    code: `# (unmatched percentage, actual class where 1 = review)
train = [(0, 0), (3, 0), (6, 1), (9, 1)]
test = [(2, 0), (4, 0), (7, 1), (10, 1)]
threshold = 3  # Look for a rule that separates the training cases

def predict(rate):
    return int(rate >= threshold)

results = [(actual, predict(rate)) for rate, actual in test]
accuracy = sum(actual == predicted for actual, predicted in results) / len(results)
print(accuracy)`,
  },
  {
    id: 'matplotlib-chart', title: 'Python · Plot an audit trend',
    instruction: 'Run the chart, then add an appropriate title and units to both y axes. These are synthetic revenue and exception counts.',
    code: `import base64, io
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

months = ["Apr", "May", "Jun", "Jul"]
fig, revenue = plt.subplots(figsize=(5, 3))
exceptions = revenue.twinx()
revenue.plot(months, [14, 18, 17, 22], color="#267052", marker="o")
exceptions.plot(months, [3, 1, 4, 2], color="#b55e19", marker="s")
revenue.set_ylabel("Revenue (₹ lakh)")
exceptions.set_ylabel("Exceptions (count)")
revenue.set_title("Monthly audit trends")
fig.tight_layout()
image = io.BytesIO()
fig.savefig(image, format="png", dpi=110)
plot_png = base64.b64encode(image.getvalue()).decode()
plt.close(fig)
print("Rendered a dual-axis chart.")`,
  },
  {
    id: 'scratch', title: 'Start from scratch',
    instruction: 'Try Python expressions, loops and the standard library. Use print() to inspect your results.',
    code: 'print("Hello, auditor!")\n',
  },
]
