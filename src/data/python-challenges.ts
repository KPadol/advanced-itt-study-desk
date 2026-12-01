export const pythonChallenges = [
  {
    id: 'net-worth', title: 'Recover the missing income',
    instruction: 'Baburao used ₹4,65,000 saved in earlier years. Update cash_hoard, run the workpaper and check the result.',
    check: 'unreported_income == 1022519',
    code: `# Baburao workpaper · FY 2019–20
opening_net_worth = 3_115_911
closing_net_worth = 5_709_911
family_spending = 1_211_140
reported_income = 2_317_621
cash_hoard = 0  # Enter the amount from earlier years

gross_income = closing_net_worth - opening_net_worth + family_spending
unreported_income = gross_income - cash_hoard - reported_income
print(f"Estimated unreported income: ₹{unreported_income:,}")`,
  },
  {
    id: 'expenses', title: 'Trace unexplained expenditure',
    instruction: 'Fix the cash sources so the list includes Manavalan’s ₹85,000 opening bank balance. Then check estimated_funds.',
    check: 'estimated_funds == 1700250',
    code: `# Manavalan · FY 2022–23
sources = [840_000, 415_000]  # Salary and honorarium
uses = [375_250, 180_000, 425_000, 935_000, 1_125_000]

estimated_funds = sum(uses) - sum(sources)
print(f"Cash uses: ₹{sum(uses):,}")
print(f"Cash sources: ₹{sum(sources):,}")
print(f"Estimated funds from unknown sources: ₹{estimated_funds:,}")`,
  },
  {
    id: 'invoices', title: 'Catch a duplicate invoice',
    instruction: 'Build a sorted list of IDs that appear more than once. There are two repeat IDs in this sample.',
    check: 'duplicate_ids == ["INV-102", "INV-103"]',
    code: `from collections import Counter

invoice_ids = ["INV-102", "INV-101", "INV-103", "INV-102", "INV-103"]
counts = Counter(invoice_ids)
duplicate_ids = []  # Use counts.items() to find repeats

print("Invoice counts:", dict(counts))
print("Review these IDs:", duplicate_ids)`,
  },
  {
    id: 'scratch', title: 'Start from scratch',
    instruction: 'Try Python expressions, loops and the standard library. Use print() to inspect your results.',
    code: 'print("Hello, auditor!")\n',
  },
]
