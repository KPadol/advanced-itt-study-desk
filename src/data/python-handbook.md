# Python handbook

## Getting Python, running scripts, and the REPL

- Install standard Python 3 (CPython) from `python.org` on Windows, macOS, or Linux; on Windows check **Add Python to PATH** during setup, and on macOS or Linux never uninstall the operating system's **system Python**.
- Distinguish **terminal commands** (typed in Command Prompt, PowerShell, or Terminal) from **Python code** (typed in `.py` script files or inside Python's interactive prompt).
- Starting Python without a filename opens the **REPL** (Read-Evaluate-Print Loop), shown by the `>>>` prompt; use it for quick checks and exit with `exit()`, `Ctrl+D` (macOS/Linux), or `Ctrl+Z` then `Enter` (Windows).
- Save multi-line work in a `.py` file using any text editor or IDE (such as IDLE, VS Code, PyCharm, or Spyder) and execute it from a terminal.

Terminal commands:

```bash
# Check your installed Python version
python3 --version        # macOS / Linux
py --version             # Windows

# Open the interactive Python REPL
python3                  # macOS / Linux
py                       # Windows

# Run a saved script
python3 report.py        # macOS / Linux
py report.py             # Windows
```

Python script example:

```python
import sys

major, minor = sys.version_info[:2]
print(f"Running Python {major}.{minor}")
print("Ready to run standalone scripts.")
```

## Whitespace, indentation, comments, and style

- Python defines code blocks with **indentation** rather than braces; follow PEP 8 by using **4 spaces per level** and never mixing tabs and spaces.
- **Comments** begin with `#` and run to the end of the line; use them sparingly to explain *why* a rule or formula is used rather than restating obvious code.
- Place a triple-quoted **docstring** (`"""..."""`) as the first statement of a module, function, or class so tools and `help()` can read it via `__doc__`.
- Follow standard naming conventions: `snake_case` for variables and functions, `PascalCase` for classes, and `UPPER_CASE` for constants.

```python
"""Check whether a product line meets a target gross margin."""

TARGET_MARGIN_PCT = 20.0  # Internal benchmark for review


def gross_margin_pct(revenue, cost):
    """Return gross margin as a percentage of revenue."""
    profit = revenue - cost
    return (profit / revenue) * 100


margin = gross_margin_pct(12500.0, 8750.0)
if margin >= TARGET_MARGIN_PCT:
    print(f"Margin OK: {margin:.1f}%")
```

```text
Margin OK: 30.0%
```

## Variables, core types, and conversions

- Assign names to values with `=`; Python is **dynamically typed**, so a name refers to whatever object is currently bound to it.
- Valid variable names contain letters, digits, and underscores, cannot begin with a digit, cannot be reserved keywords, and are **case-sensitive** (`rate` and `Rate` are distinct).
- Check types with `type(x)` or `isinstance(x, int)`, and convert explicitly with `int()`, `float()`, `str()`, or `bool()`; invalid conversions such as `int("12.5")` raise `ValueError`.

| Type | Example | Typical use |
| --- | --- | --- |
| `int` | `40`, `-7` | Whole numbers and counts |
| `float` | `19.5`, `3.14` | Measurements and scientific math |
| `str` | `"Northwind"` | Text data |
| `bool` | `True`, `False` | Logical flags and conditions |
| `NoneType` | `None` | Absence of a value |

```python
raw_units = "40"
raw_price = "19.50"

units = int(raw_units)
unit_price = float(raw_price)
total = units * unit_price
is_large_order = total >= 500

print(type(units).__name__, type(total).__name__, type(is_large_order).__name__)
print("Summary: " + str(units) + " units = $" + str(total))
```

```text
int float bool
Summary: 40 units = $780.0
```

## Numbers, Decimal, and floating-point pitfalls

- Core numeric operators include `+`, `-`, `*`, true division `/` (always returns `float`), floor division `//` (rounds downward), remainder `%`, and power `**`.
- Binary `float` numbers approximate most base-10 fractions (IEEE-754 double precision), so `0.1 + 0.2 == 0.3` is `False`; use `math.isclose()` when comparing floats.
- For exact base-10 arithmetic such as currency, fees, or ledger totals, use `decimal.Decimal` created from **strings** (`Decimal("0.10")`), not floats (`Decimal(0.1)` preserves the binary error).
- Round `Decimal` values explicitly with `.quantize(Decimal("0.01"), rounding=...)` using modes such as `ROUND_HALF_UP` or `ROUND_HALF_EVEN` (the tie-to-even rule used by built-in `round()`).
- Underscores (`1_000_000`) make large numeric literals easier to read without changing their value.

```python
from decimal import Decimal, ROUND_HALF_UP

# Binary float approximation
print("Float sum:", 0.1 + 0.2)
print("Float equals 0.3?", 0.1 + 0.2 == 0.3)

# Exact base-10 arithmetic with Decimal
subtotal = Decimal("19.95") * 3
fee_rate = Decimal("0.075")
fee = (subtotal * fee_rate).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
total = subtotal + fee

print("Subtotal:", subtotal)
print("Fee:", fee)
print("Total:", total)
```

```text
Float sum: 0.30000000000000004
Float equals 0.3? False
Subtotal: 59.85
Fee: 4.49
Total: 64.34
```

## Strings, slicing, and f-strings

- Strings (`str`) are **immutable** Unicode sequences delimited by single, double, or triple quotes; prefix with `r"..."` for raw strings so backslashes are kept literally.
- Indexing starts at `0` (`s[0]`, `s[-1]`); slicing `s[start:stop:step]` includes `start`, excludes `stop`, and handles out-of-range slice bounds without raising `IndexError`.
- String methods such as `.strip()`, `.lower()`, `.upper()`, `.replace()`, `.split()`, `.join()`, `.startswith()`, and `.find()` return new strings without altering the original.
- **f-strings** (`f"{amount:,.2f}"`) interpolate expressions cleanly and support thousands separators, signs, alignment, percentages, and fixed decimal places.
- Escape sequences like `\n` (newline), `\t` (tab), `\"`, and `\\` insert special characters into standard strings.

```python
raw_ticker = "  acme-corp  "
ticker = raw_ticker.strip().upper()
prefix = ticker[:4]

price = 1234.5
change_pct = 0.0342

print(f"Ticker: {ticker} (prefix: {prefix})")
print(f"Price: ${price:,.2f} | Change: {change_pct:+.2%}")
print(" | ".join(["Q1", "Q2", "Q3", "Q4"]))
```

```text
Ticker: ACME-CORP (prefix: ACME)
Price: $1,234.50 | Change: +3.42%
Q1 | Q2 | Q3 | Q4
```

## Printing output and reading input

- `print()` converts arguments to human-readable strings separated by spaces; customize output with `sep` (field separator) and `end` (line ending instead of `\n`).
- In interactive scripts, `input("Prompt: ")` reads a line from the keyboard and **always returns a `str`**, so numeric entries must be cleaned and converted with `int()`, `float()`, or `Decimal()`.
- Use `repr(value)` when troubleshooting whitespace or type mismatches, because `print()` hides surrounding quotes and renders escape sequences.
- Separate string parsing from `input()` calls so your parsing functions can be tested directly with literal strings.

```python
from decimal import Decimal


def parse_deposit(raw_text):
    cleaned = raw_text.strip().replace(",", "")
    return Decimal(cleaned)


sample_entry = "  1,250.50  "
amount = parse_deposit(sample_entry)

print("Raw:", repr(sample_entry))
print("Account", "Checking", f"${amount:,.2f}", sep=" | ")
print("Status: ", end="")
print("Recorded")
```

```text
Raw: '  1,250.50  '
Account | Checking | $1,250.50
Status: Recorded
```

## Lists and tuples

- **Lists** (`[1, 2, 3]`) are ordered, **mutable** sequences ideal for items that change over time; **tuples** (`(1, 2, 3)`) are ordered, **immutable** sequences suited for fixed records.
- A one-item tuple requires a trailing comma (`("Q1",)`), while `("Q1")` is just a parenthesized string.
- Mutating list methods like `.append()`, `.extend()`, `.insert()`, `.remove()`, `.sort()`, and `.reverse()` modify the list in place and return `None`; `.pop()` removes and returns an element.
- Both lists and tuples support indexing, slicing, `len()`, `in` checks, and **sequence unpacking** (`first, *middle, last = seq`).
- Copy a list with `.copy()` or `items[:]` when you want to modify a copy without mutating the original reference.

```python
quarters = ("Q1", "Q2", "Q3", "Q4")
expenses = [1200, 950, 1400]
expenses.append(1100)

first_q, *middle_qs, last_q = quarters
sorted_copy = sorted(expenses)

print("Range:", first_q, "to", last_q, "middle:", middle_qs)
print("Original:", expenses)
print("Sorted copy:", sorted_copy)
```

```text
Range: Q1 to Q4 middle: ['Q2', 'Q3']
Original: [1200, 950, 1400, 1100]
Sorted copy: [950, 1100, 1200, 1400]
```

## Dictionaries and sets

- **Dictionaries** (`{"rent": 2000}`) map unique, hashable keys to values and preserve insertion order in modern Python 3.
- Use `d.get(key, default)` for safe lookups, `.items()` to loop over key-value pairs, and `d1 | d2` (Python 3.9+) to merge dictionaries into a new dictionary.
- **Sets** (`{"rent", "travel"}`) store unordered, unique hashable elements; always create an empty set with `set()` because `{}` creates an empty dictionary.
- Sets offer fast membership tests (`x in items`) and set algebra: union (`|`), intersection (`&`), difference (`-`), and symmetric difference (`^`).
- Mutable objects like lists and dicts cannot be dictionary keys or set members; convert them to tuples if needed.

```python
base_budget = {"rent": 2000, "software": 350}
updates = {"software": 400, "travel": 600}
budget = base_budget | updates

print("Software:", budget.get("software"))
print("Marketing:", budget.get("marketing", 0))

planned = set(budget.keys())
actual = {"rent", "software", "supplies"}
print("Shared categories:", sorted(planned & actual))
print("Unplanned spend:", sorted(actual - planned))
```

```text
Software: 400
Marketing: 0
Shared categories: ['rent', 'software']
Unplanned spend: ['supplies']
```

## Conditionals and structural matching

- `if`, `elif`, and `else` evaluate conditions top to bottom and run only the first matching branch.
- Comparison operators (`==`, `!=`, `<`, `<=`, `>`, `>=`) can be chained (`-10 < pct <= 5`), and boolean operators (`and`, `or`, `not`) short-circuit as soon as the outcome is known.
- Use `is` / `is not` for identity comparisons such as `value is None`, and `==` for value equality; `0`, `None`, and empty containers (`""`, `[]`, `{}`) evaluate as falsy.
- Inline conditional expressions (`"ok" if x >= 0 else "alert"`) keep simple two-way assignments concise.
- Python 3.10+ supports `match` / `case` for readable multi-way matching against values or patterns, using `case _:` as the default branch.

```python
def classify_variance(variance_pct):
    if variance_pct <= -10:
        return "significantly under budget"
    elif -10 < variance_pct <= 5:
        return "on track"
    else:
        return "over budget"


def status_message(code):
    match code:
        case 200:
            return "OK"
        case 400 | 404:
            return "Client error"
        case 500:
            return "Server error"
        case _:
            return "Other status"


for pct in (-12.5, 2.0, 9.5):
    print(f"{pct:+.1f}% -> {classify_variance(pct)}")
print("HTTP 404 ->", status_message(404))
```

```text
-12.5% -> significantly under budget
+2.0% -> on track
+9.5% -> over budget
HTTP 404 -> Client error
```

## Loops and iteration tools

- `for` loops iterate directly over any iterable (lists, tuples, strings, dicts, ranges, files) without manual index counters.
- Pair `range(start, stop, step)` for integer sequences, `enumerate(seq, start=1)` for numbered items, and `zip(seq1, seq2)` to walk parallel sequences together.
- `while` loops repeat while a condition remains truthy; always update loop state so the loop terminates.
- Use `break` to exit a loop early, `continue` to skip to the next iteration, and `pass` as an empty placeholder statement.
- A loop's optional `else:` clause executes only when the loop completes normally without encountering `break`.

```python
months = ["Jan", "Feb", "Mar"]
cash_flows = [1200, -450, 900]

balance = 0
for idx, (month, flow) in enumerate(zip(months, cash_flows), start=1):
    if flow < 0:
        print(f"{idx}. {month}: outflow of ${abs(flow)}")
    else:
        print(f"{idx}. {month}: inflow of ${flow}")
    balance += flow

print("Ending balance:", balance)

for flow in cash_flows:
    if flow < -1000:
        print("Large deficit found")
        break
else:
    print("No single outflow exceeded $1000")
```

```text
1. Jan: inflow of $1200
2. Feb: outflow of $450
3. Mar: inflow of $900
Ending balance: 1650
No single outflow exceeded $1000
```

## Functions, default arguments, and scope

- Define reusable logic with `def name(params):` and pass results back with `return`; omitting `return` returns `None`.
- Combine positional arguments, keyword arguments, default values, `*args` (extra positional values as a tuple), and `**kwargs` (extra keyword values as a dict).
- **Avoid mutable default arguments** such as `items=[]`: defaults are evaluated once when the function is defined and shared across calls; default to `None` and create a fresh container inside the body.
- Name lookup follows the **LEGB** order: **L**ocal, **E**nclosing functions, **G**lobal module scope, and **B**uilt-ins.
- Rebinding a variable inside a function creates a local variable unless declared `global` or `nonlocal`; returning values is clearer and safer than mutating global state.

```python
def add_line_item(item, items=None):
    """Return a list containing existing items plus the new item."""
    if items is None:
        items = []
    items.append(item)
    return items


def invoice_total(*amounts, discount_pct=0.0):
    subtotal = sum(amounts)
    return round(subtotal * (1 - discount_pct / 100), 2)


cart_a = add_line_item("Keyboard")
cart_b = add_line_item("Mouse")

print("Cart A:", cart_a)
print("Cart B:", cart_b)
print("Invoice total:", invoice_total(120, 80, 50, discount_pct=10))
```

```text
Cart A: ['Keyboard']
Cart B: ['Mouse']
Invoice total: 225.0
```

## Comprehensions, lambdas, and sorting

- **List, dict, and set comprehensions** transform and filter iterables concisely (`[expr for x in data if condition]`), often replacing `map()` and `filter()` with clearer syntax.
- Keep comprehensions short; when transformation logic needs multiple steps or error handling, use a regular `for` loop.
- **Lambda expressions** (`lambda row: row[1]`) create small single-expression functions, ideal as `key` functions for sorting or aggregation.
- `sorted(iterable, key=..., reverse=False)` returns a new sorted list for any iterable without modifying the original, whereas `list.sort()` sorts a list in place.

```python
transactions = [
    ("Office rent", 2200),
    ("Cloud hosting", 480),
    ("Travel", 750),
    ("Snacks", 45),
]

major = [name for name, amt in transactions if amt >= 500]
by_amount = sorted(transactions, key=lambda row: row[1], reverse=True)
lookup = {name: amt for name, amt in transactions}

print("Major items:", major)
print("Top spend:", by_amount[0])
print("Cloud hosting:", lookup["Cloud hosting"])
```

```text
Major items: ['Office rent', 'Travel']
Top spend: ('Office rent', 2200)
Cloud hosting: 480
```

## Iterators and generators

- An **iterable** produces an **iterator** via `iter()`, and an iterator yields values one at a time via `next()` until raising `StopIteration`.
- **Generator functions** use `yield` to produce values lazily, pausing execution and preserving local state between items without storing the whole sequence in memory.
- **Generator expressions** (`(n * n for n in range(100))`) use parentheses instead of brackets and work seamlessly inside functions like `sum()`, `min()`, `max()`, and `any()`.
- Generators and iterators are **single-pass**: once exhausted, create a new generator if you need to iterate again.

```python
def compound_balances(principal, rate, periods):
    balance = principal
    for period in range(1, periods + 1):
        balance = round(balance * (1 + rate), 2)
        yield period, balance


for year, value in compound_balances(1000.0, 0.10, 3):
    print(f"Year {year}: ${value:,.2f}")

even_squares_total = sum(n * n for n in range(1, 11) if n % 2 == 0)
print("Sum of even squares (1..10):", even_squares_total)
```

```text
Year 1: $1,100.00
Year 2: $1,210.00
Year 3: $1,331.00
Sum of even squares (1..10): 220
```

## Error handling and reading tracebacks

- **Syntax errors** stop a program before it runs due to invalid Python grammar; **exceptions** (such as `ValueError`, `KeyError`, `ZeroDivisionError`, or `FileNotFoundError`) occur during execution.
- Read **tracebacks from the bottom up**: the final line gives the exception class and message, while lines above show the exact file, line number, and call chain.
- Catch only specific exceptions you know how to handle (`except ZeroDivisionError:`); avoid bare `except:` blocks that mask unexpected bugs.
- Use `else:` for code that runs only when `try` succeeds, `finally:` for guaranteed cleanup, and `raise` (including custom `Exception` subclasses) to report invalid inputs.

```python
class NegativeQuantityError(ValueError):
    """Raised when a quantity cannot be negative."""


def unit_cost(total_cost, quantity):
    if quantity < 0:
        raise NegativeQuantityError("quantity cannot be negative")
    return total_cost / quantity


for cost, qty in [(500, 25), (500, 0), (500, -5)]:
    try:
        result = unit_cost(cost, qty)
    except ZeroDivisionError:
        print(f"qty={qty}: cannot divide by zero")
    except NegativeQuantityError as err:
        print(f"qty={qty}: {err}")
    else:
        print(f"qty={qty}: unit cost = ${result:.2f}")
```

```text
qty=25: unit cost = $20.00
qty=0: cannot divide by zero
qty=-5: quantity cannot be negative
```

## Paths, files, CSV, and JSON

- Build cross-platform paths with `pathlib.Path` and `/` (`folder / "expenses.csv"`) so code runs identically on Windows, macOS, and Linux.
- Open files with a `with` statement so Python closes handles automatically even on errors, and pass `encoding="utf-8"` for portable text files.
- Use `csv.DictReader` and `csv.DictWriter` (with `newline=""`) for CSV data, and `json.dumps`/`json.loads` or `json.dump`/`json.load` for structured JSON.
- Use `tempfile.TemporaryDirectory()` for scratch outputs in examples and tests.

| Mode | Meaning |
| --- | --- |
| `"r"` | Read text (default; fails if missing) |
| `"w"` | Write text (creates or overwrites file) |
| `"a"` | Append text to end of file |
| `"x"` | Create new file (fails if it already exists) |
| `"rb"` / `"wb"` | Read or write raw binary bytes (images, PDFs) |

```python
import csv
import json
from pathlib import Path
import tempfile

rows = [
    {"dept": "Sales", "spend": "1200.50"},
    {"dept": "Ops", "spend": "840.00"},
]

with tempfile.TemporaryDirectory() as tmpdir:
    root = Path(tmpdir)
    csv_path = root / "expenses.csv"
    json_path = root / "summary.json"

    with csv_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=["dept", "spend"])
        writer.writeheader()
        writer.writerows(rows)

    with csv_path.open("r", encoding="utf-8", newline="") as f:
        loaded = list(csv.DictReader(f))

    summary = {"count": len(loaded), "departments": [r["dept"] for r in loaded]}
    json_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")

    print(json.loads(json_path.read_text(encoding="utf-8")))
```

```text
{'count': 2, 'departments': ['Sales', 'Ops']}
```

## Modules, imports, and the main guard

- Every `.py` file is a **module**, and a folder of modules is a **package** (traditionally containing `__init__.py`); splitting logic across modules improves maintainability.
- Prefer explicit imports (`import math`, `import statistics as stats`, `from decimal import Decimal`) over `from module import *`, which clutters the namespace and can shadow existing names.
- Avoid naming your own files after standard library modules (such as `csv.py`, `json.py`, or `statistics.py`), because Python searches the current script directory first in `sys.path`.
- When a file runs directly, Python sets `__name__ == "__main__"`; when imported, `__name__` is the module name.
- Guard script execution with `if __name__ == "__main__":` so other files and test runners can import functions cleanly without triggering top-level output.

```python
import math
from statistics import mean as avg


def summarize_circle_areas(radii):
    areas = [round(math.pi * r * r, 2) for r in radii]
    return areas, round(avg(areas), 2)


def main():
    areas, average_area = summarize_circle_areas([1, 2, 3])
    print("Areas:", areas)
    print("Average area:", average_area)


if __name__ == "__main__":
    main()
```

```text
Areas: [3.14, 12.57, 28.27]
Average area: 14.66
```

## Basic classes and dataclasses

- A **class** groups data (attributes) and functions (methods) into a reusable type; `__init__(self, ...)` initializes each new instance.
- Store per-object state on `self` (**instance attributes**), and reserve **class attributes** for immutable defaults shared by every instance.
- Subclasses inherit attributes and methods from a parent class (`class Child(Parent):`) and can extend parent behavior using `super()`.
- Use `@property` for computed read-only attributes and dunder methods like `__repr__` and `__eq__` for clean display and comparisons.
- Use `@dataclass` from `dataclasses` for structured record types to generate `__init__`, `__repr__`, and `__eq__` automatically.

```python
from dataclasses import dataclass
from decimal import Decimal


@dataclass
class LineItem:
    description: str
    quantity: int
    unit_price: Decimal

    @property
    def extended_price(self) -> Decimal:
        return self.unit_price * self.quantity


class Invoice:
    def __init__(self, customer: str) -> None:
        self.customer = customer
        self.items: list[LineItem] = []

    def add(self, item: LineItem) -> None:
        self.items.append(item)

    def total(self) -> Decimal:
        return sum((i.extended_price for i in self.items), Decimal("0.00"))


inv = Invoice("Northwind")
inv.add(LineItem("Audit hours", 4, Decimal("125.00")))
inv.add(LineItem("Filing fee", 1, Decimal("75.00")))

print(inv.items[0])
print(f"{inv.customer} total: ${inv.total():,.2f}")
```

```text
LineItem(description='Audit hours', quantity=4, unit_price=Decimal('125.00'))
Northwind total: $575.00
```

## Type annotations and static typing basics

- Annotate variables (`count: int = 0`), parameters, and return types (`-> Decimal | None`) to document expected data types for humans and editors.
- Modern Python 3 supports built-in generic collections (`list[str]`, `dict[str, Decimal]`) and union types (`Decimal | None`) directly, alongside abstract interfaces in `collections.abc` (`Sequence`, `Mapping`).
- Type hints are **not enforced at runtime** by Python; they are stored in `__annotations__` and checked before running code with optional static type checkers such as `mypy` or `pyright`.
- Start by annotating public function signatures and dataclasses—that delivers most of the clarity and bug-finding benefit.

```python
from collections.abc import Sequence
from decimal import Decimal


def weighted_average(
    values: Sequence[Decimal],
    weights: Sequence[Decimal],
) -> Decimal | None:
    total_weight = sum(weights, Decimal("0"))
    if total_weight == 0:
        return None
    weighted_sum = sum((v * w for v, w in zip(values, weights)), Decimal("0"))
    return (weighted_sum / total_weight).quantize(Decimal("0.01"))


rates = [Decimal("4.00"), Decimal("6.00")]
balances = [Decimal("1000"), Decimal("3000")]
avg_rate = weighted_average(rates, balances)
print("Weighted rate:", avg_rate)
print("Annotated keys:", list(weighted_average.__annotations__.keys()))
```

```text
Weighted rate: 5.50
Annotated keys: ['values', 'weights', 'return']
```

## Assertions, unittest, and debugging

- `assert condition, "message"` checks internal invariants during development, raising `AssertionError` on failure; never use `assert` for input validation because `python -O` strips assertions.
- Write repeatable automated tests with the standard `unittest` module (`unittest.TestCase`, `assertEqual`, `assertRaises`) and run them from a terminal with `python3 -m unittest discover` (or `py -m unittest discover` on Windows).
- The `doctest` module can also verify interactive examples inside docstrings.
- For debugging beyond tracebacks, pause execution with `breakpoint()` (which opens the built-in `pdb` debugger), step through code in your editor's debugger, or record structured diagnostics with the `logging` module.

```python
import io
import unittest
from decimal import Decimal


def net_margin(revenue: Decimal, expenses: Decimal) -> Decimal:
    if revenue <= 0:
        raise ValueError("revenue must be positive")
    return ((revenue - expenses) / revenue).quantize(Decimal("0.0001"))


class TestNetMargin(unittest.TestCase):
    def test_positive_margin(self):
        self.assertEqual(
            net_margin(Decimal("1000"), Decimal("750")),
            Decimal("0.2500"),
        )

    def test_non_positive_revenue_raises(self):
        with self.assertRaises(ValueError):
            net_margin(Decimal("0"), Decimal("100"))


assert net_margin(Decimal("200"), Decimal("150")) == Decimal("0.2500")
suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestNetMargin)
result = unittest.TextTestRunner(stream=io.StringIO()).run(suite)
print("Tests run:", result.testsRun, "Passed:", result.wasSuccessful())
```

```text
Tests run: 2 Passed: True
```

## Virtual environments and pip

- A **virtual environment** isolates a project's third-party packages from other projects and from the system Python installation.
- Create one with the built-in `venv` module (commonly named `.venv` and excluded from version control), then activate it in your terminal before installing packages.
- Use `python -m pip` inside the active environment to install, upgrade, inspect, or remove packages from PyPI (`pypi.org`).
- Export pinned versions with `pip freeze > requirements.txt` and reproduce the environment on another machine with `pip install -r requirements.txt`.

Terminal commands:

```bash
# Create and activate on macOS / Linux
python3 -m venv .venv
source .venv/bin/activate

# Create and activate on Windows (PowerShell)
py -m venv .venv
.venv\Scripts\Activate.ps1

# Create and activate on Windows (Command Prompt)
py -m venv .venv
.venv\Scripts\activate.bat

# Manage packages inside the activated environment
python -m pip install --upgrade pip
python -m pip install requests==2.32.3
python -m pip list
python -m pip freeze > requirements.txt
python -m pip install -r requirements.txt
deactivate
```

Python check to see whether a virtual environment is active:

```python
import sys
from pathlib import Path

in_venv = sys.prefix != sys.base_prefix
print("Interpreter:", Path(sys.executable).name)
print("Virtual environment active?", in_venv)
```

## Practical standard library modules

- Python follows a **batteries included** philosophy: many day-to-day tasks need zero third-party installs.
- Reach for the standard library first when your script only needs dates, counting, basic statistics, files, structured text, or exact decimal math.

| Module | Key role |
| --- | --- |
| `datetime` | Dates, timestamps, time deltas, and ISO-8601 formatting |
| `collections` | `Counter`, `defaultdict`, `deque`, and `namedtuple` |
| `statistics` | `mean`, `median`, `stdev`, and `variance` |
| `pathlib` | Cross-platform object-oriented file paths |
| `csv` | Safe reading and writing of delimited tables |
| `json` | Encoding and decoding JSON data |
| `decimal` | Exact base-10 arithmetic and controlled rounding |
| `re` | Regular-expression matching and extraction |
| `sqlite3` | Embedded single-file or in-memory SQL database |

```python
from collections import Counter, defaultdict
from datetime import date, timedelta
from decimal import Decimal
import statistics

ledger = [
    ("2025-01-05", "Travel", Decimal("320.00")),
    ("2025-01-12", "Software", Decimal("150.00")),
    ("2025-01-19", "Travel", Decimal("480.00")),
    ("2025-01-26", "Software", Decimal("150.00")),
]

totals_by_cat = defaultdict(Decimal)
counts = Counter()
amounts = []

for iso_day, category, amount in ledger:
    entry_date = date.fromisoformat(iso_day)
    if entry_date <= date(2025, 1, 1) + timedelta(days=30):
        totals_by_cat[category] += amount
        counts[category] += 1
        amounts.append(amount)

print("Counts:", dict(counts))
print("Totals:", {k: str(v) for k, v in totals_by_cat.items()})
print(f"Mean: ${statistics.mean(amounts):.2f} | Median: ${statistics.median(amounts):.2f}")
```

```text
Counts: {'Travel': 2, 'Software': 2}
Totals: {'Travel': '800.00', 'Software': '300.00'}
Mean: $275.00 | Median: $235.00
```

## Regular expressions and SQLite in the standard library

- Use `re` with raw strings (`r"..."`) to match structured patterns like invoice codes, dates, or log lines; stick to ordinary string methods when a plain substring search is enough.
- Compile reused patterns with `re.compile(...)` for readability and repeated matching.
- Use `sqlite3` for lightweight relational storage without running a database server, using either a file path or `":memory:"`.
- Always bind SQL parameters with `?` placeholders instead of string formatting to avoid quoting errors and SQL injection, and close connections cleanly (for example with `contextlib.closing`).

```python
from contextlib import closing
from pathlib import Path
import re
import sqlite3
import tempfile

log_lines = [
    "INV-2025-001 | Northwind | 1250.00",
    "INV-2025-002 | Contoso   | 890.50",
    "NOTE: manual adjustment pending",
]
pattern = re.compile(r"^(INV-\d{4}-\d{3})\s*\|\s*(\w+)\s*\|\s*(\d+\.\d{2})$")

records = []
for line in log_lines:
    match = pattern.match(line)
    if match:
        inv_id, client, amount = match.groups()
        records.append((inv_id, client, float(amount)))

with tempfile.TemporaryDirectory() as tmpdir:
    db_path = Path(tmpdir) / "invoices.db"
    with closing(sqlite3.connect(db_path)) as conn:
        with conn:
            conn.execute(
                "CREATE TABLE invoices (id TEXT PRIMARY KEY, client TEXT, amount REAL)"
            )
            conn.executemany("INSERT INTO invoices VALUES (?, ?, ?)", records)
        total = conn.execute("SELECT SUM(amount) FROM invoices").fetchone()[0]
        rows = conn.execute(
            "SELECT id, client, amount FROM invoices ORDER BY amount DESC"
        ).fetchall()

    print("Stored rows:", rows)
    print(f"SQL total: ${total:,.2f}")
```

```text
Stored rows: [('INV-2025-001', 'Northwind', 1250.0), ('INV-2025-002', 'Contoso', 890.5)]
SQL total: $2,140.50
```

## Popular third-party libraries and optional dependencies

- Python's ecosystem extends the standard library with specialized packages installed via `pip` in a virtual environment (or via distributions like Anaconda for scientific bundles).
- Keep core scripts runnable on standard Python when possible, and detect optional dependencies gracefully with `importlib.util.find_spec()` or `try` / `except ImportError:` so users get a clear install message.
- Separate optional extras (such as plotting or Excel export) from core requirements so lightweight automation stays fast to deploy.

| Library | Import name | Primary role |
| --- | --- | --- |
| NumPy | `numpy` | Fast N-dimensional arrays, vectorized math, linear algebra |
| pandas | `pandas` | Tabular DataFrames, grouping, joins, time-series analysis |
| Matplotlib | `matplotlib` | Foundational 2D charts, subplots, and figures |
| seaborn | `seaborn` | Statistical visualizations built on Matplotlib |
| openpyxl | `openpyxl` | Reading, writing, and styling `.xlsx` Excel workbooks |
| scikit-learn | `sklearn` | Classical machine learning, preprocessing, and model evaluation |
| requests | `requests` | Ergonomic HTTP client for web APIs and downloads |

Terminal command to install optional packages inside an activated virtual environment:

```bash
python -m pip install numpy pandas matplotlib seaborn openpyxl scikit-learn requests
```

Python check for optional dependencies using only the standard library (output reflects what is installed in your environment):

```python
import importlib.util

OPTIONAL_PACKAGES = {
    "numpy": "array math",
    "pandas": "tabular analysis",
    "matplotlib": "plotting",
    "seaborn": "statistical charts",
    "openpyxl": "Excel .xlsx files",
    "sklearn": "machine learning",
    "requests": "HTTP requests",
}

for module_name, role in OPTIONAL_PACKAGES.items():
    status = "available" if importlib.util.find_spec(module_name) else "not installed"
    print(f"{module_name:10s} ({role}): {status}")
```

## Practical workpaper and reporting example

- This end-to-end standard-library script aggregates budget-versus-actual entries using `Decimal`, `dataclass`, `defaultdict`, `csv`, `json`, `pathlib`, and `tempfile`.
- It writes both a tabular CSV workpaper and a JSON executive summary inside a temporary directory, then prints a formatted variance table.
- Replace the literal `RAW_TRANSACTIONS` list with a `csv.DictReader` input and a real output `Path` when adapting the pattern to your own reporting workflow.

```python
from collections import defaultdict
import csv
from dataclasses import dataclass
from datetime import date
from decimal import Decimal, ROUND_HALF_UP
import json
from pathlib import Path
import tempfile


@dataclass(frozen=True)
class BudgetLine:
    department: str
    budget: Decimal
    actual: Decimal

    @property
    def variance(self) -> Decimal:
        return self.actual - self.budget

    @property
    def variance_pct(self) -> Decimal:
        if self.budget == 0:
            return Decimal("0.0")
        pct = (self.variance / self.budget) * Decimal("100")
        return pct.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)


RAW_TRANSACTIONS = [
    ("Engineering", "budget", "5000.00"),
    ("Engineering", "actual", "3100.00"),
    ("Engineering", "actual", "1650.00"),
    ("Operations", "budget", "3000.00"),
    ("Operations", "actual", "3240.00"),
    ("Marketing", "budget", "2000.00"),
    ("Marketing", "actual", "1900.00"),
]


def build_workpaper(rows: list[tuple[str, str, str]]) -> list[BudgetLine]:
    buckets: dict[str, dict[str, Decimal]] = defaultdict(
        lambda: {"budget": Decimal("0.00"), "actual": Decimal("0.00")}
    )
    for dept, kind, amount in rows:
        buckets[dept][kind] += Decimal(amount)

    return [
        BudgetLine(dept, vals["budget"], vals["actual"])
        for dept, vals in sorted(buckets.items())
    ]


def main() -> None:
    lines = build_workpaper(RAW_TRANSACTIONS)
    total_budget = sum((x.budget for x in lines), Decimal("0.00"))
    total_actual = sum((x.actual for x in lines), Decimal("0.00"))
    total_var = total_actual - total_budget

    with tempfile.TemporaryDirectory() as tmpdir:
        out_dir = Path(tmpdir)
        csv_file = out_dir / "variance_workpaper.csv"
        json_file = out_dir / "executive_summary.json"

        with csv_file.open("w", encoding="utf-8", newline="") as f:
            writer = csv.writer(f)
            writer.writerow(["department", "budget", "actual", "variance", "variance_pct"])
            for line in lines:
                writer.writerow([
                    line.department,
                    f"{line.budget:.2f}",
                    f"{line.actual:.2f}",
                    f"{line.variance:+.2f}",
                    f"{line.variance_pct:+.1f}%",
                ])

        summary = {
            "report_date": date(2025, 3, 31).isoformat(),
            "departments": len(lines),
            "total_budget": f"{total_budget:.2f}",
            "total_actual": f"{total_actual:.2f}",
            "total_variance": f"{total_var:+.2f}",
        }
        json_file.write_text(json.dumps(summary, indent=2), encoding="utf-8")

        print(f"Budget Variance Workpaper ({summary['report_date']})")
        print(f"{'Department':<12} {'Budget':>10} {'Actual':>10} {'Variance':>10} {'Var %':>8}")
        for line in lines:
            print(
                f"{line.department:<12} {line.budget:>10.2f} {line.actual:>10.2f} "
                f"{line.variance:>+10.2f} {line.variance_pct:>+7.1f}%"
            )
        print(f"{'TOTAL':<12} {total_budget:>10.2f} {total_actual:>10.2f} {total_var:>+10.2f}")
        print("Files written:", sorted(p.name for p in out_dir.iterdir()))


if __name__ == "__main__":
    main()
```

```text
Budget Variance Workpaper (2025-03-31)
Department       Budget     Actual   Variance    Var %
Engineering     5000.00    4750.00    -250.00    -5.0%
Marketing       2000.00    1900.00    -100.00    -5.0%
Operations      3000.00    3240.00    +240.00    +8.0%
TOTAL          10000.00    9890.00    -110.00
Files written: ['executive_summary.json', 'variance_workpaper.csv']
```
