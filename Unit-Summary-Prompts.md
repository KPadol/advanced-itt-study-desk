# Prompts for Advanced ITT unit summaries

Attach the matching ICAI unit PDF and its unit brief, if available. Paste the shared prompt plus one unit instruction into the LLM. Save each response as its own JSON file and attach it here. The prompts are independent and can be run in any order.

## Shared prompt

```text
Create a source-checked study package from the attached ICAI AICITSS Advanced ITT January 2025 unit PDF. Read every page, including tables, diagram labels, captions, appendix tasks, question banks and answer keys. The output will be used in a public educational app. Write original explanations and new practice questions. Index ICAI questions by printed page and question number, without reproducing their wording or options. Use only synthetic values for new cases.

Keep technical distinctions, exact menu labels, formulas, standard numbers and thresholds when they affect an answer. Cite printed PDF pages, never invent them. Separate what the edition says from current product behaviour or law. Record an unclear or inconsistent key as a discrepancy and link both source pages. If a topic appears only in the unit brief or learning objectives, say so in the coverage record. Do not invent an official question or answer.

Return valid JSON only. Keep the official chapter order. Use one record per chapter and represent sub-sections in `blocks` and `labs`. Use these fields exactly:

{
  "unit": "unit-slug",
  "edition": "January 2025",
  "chapters": [{
    "id": "1",
    "title": "Official chapter title",
    "pages": "printed page range",
    "memoryHook": "One precise recall cue",
    "blocks": [{"title":"Topic", "kind":"rule|alert|workflow|trap", "page":"printed page or range", "points":["Original concise explanation"]}],
    "labs": [{"title":"Interactive exercise", "kind":"calculator|workflow|scenario|notebook", "page":"printed page or range", "inputs":["what the student controls"], "steps":["what changes or is shown"], "expected":"testable result"}],
    "tasks": [{"page":"printed page", "task":"Original paraphrase of a textbook task", "check":"A concrete sign the student completed it"}],
    "practice": [{"prompt":"Original scenario question", "options":["A text","B text","C text","D text"], "correctIndex":0, "explanation":"Why this answer follows", "page":"printed page or range"}],
    "officialReferences": [{"section":"Printed section or bank title", "number":"printed label", "questionPage":123, "keyPage":125, "key":"A|B|C|D|null", "note":"Optional source or discrepancy note"}]
  }],
  "coverage": [{"pages":"printed page or range", "topic":"material reviewed", "status":"covered|referenced|unclear", "note":"why anything remains uncertain"}]
}

Provide three or more original practice questions per chapter. Validate every correctIndex against its options. If an official key is absent, use null. When a question number is repeated, keep its printed label and distinct page. If JSON would exceed your output limit, return whole chapters in separate valid JSON responses using the same shape. Never cut off a JSON document midway.
```

## Module 1, Unit 1 · Forensic Accounting and Fraud Detection

```text
Use unit slug forensic-accounting. Cover all five chapters. Verify the Baburao, Pillechan, Dinesan and Manavalan workpapers with year-by-year inputs, sign conventions and check totals. Map the 12 financial-data stages, 8 intelligence stages and 13 expenditure stages. Preserve the cited statutory sections, all proper FAIS titles from 110 through 610, portal evidence, fraud case figures and Triangle/Diamond distinctions. Examine all 18 printed MCQs and mark where ICAI gives no independent key. Propose a review checklist for the source chapter, even if a workpaper already exists in the app.
```

## Module 1, Unit 2 · Digital Forensics and Cyber Security

```text
Use unit slug digital-forensics. Cover chapters 1–8 and index the 120 printed MCQs by bank and page, including Chapter 4 Q2, Chapter 5 Q14 and Chapter 8 Q9. Focus on recognition, controls, incident response and lawful handling of synthetic evidence. Cover fraud and malware categories, printed incident statistics, lifecycle distinctions, volatility order, preservation, write blockers, hashes and chain of custody. Map cited law and reporting duties in their textbook context. Classify forensic and public-evidence tools by purpose. Keep lab scenarios defensive and synthetic. Exclude attack execution, target discovery methods, intrusion instructions and exploit demonstrations.
```

## Module 1, Unit 3 · Robotic Process Automation

```text
Use unit slug robotic-process-automation. Cover all three RPA chapters and p. 413 tasks and knowledge. Distinguish attended, unattended, hybrid and cognitive automation; screen interaction, APIs and macros; process selection, governance, credential vaults, bot identity, SoD, UAT and exceptions. Preserve the 30–50% and 25–40% figures with their own contexts and the Chapter 3 section numbering. Propose an adjustable ROI lab, an invoice-to-ERP workflow and a mock UI/SMTP exercise that sends no messages.
```

## Module 1, Unit 4 · Oracle Fusion ERP Audit

```text
Use unit slug oracle-fusion. Cover P2P, O2C and Fusion Audit. Extract each screen path, button, report and transaction status in the order shown. Record what auditors test at each step, including establishment of a valid purchase, match exceptions, approvals, AR/GL posting and audit history. Include the six P2P risks and all four audit configuration/verification scenarios. Propose an editable PO/receipt/invoice match and a source-traceable configuration simulator. State whether the unit contains a printed MCQ bank.
```

## Module 1, Unit 5 · Microsoft Dynamics 365 Finance and Operations

```text
Use unit slug dynamics-365. Cover all six chapters and index all 90 printed questions. Detail product families, report tools, Dataverse integration, legal entities, sales tax, main accounts and financial dimensions, calendars, journals, AP/AR and collections, cash/bank, expenses, assets and budgets. Explain how the textbook wording and printed keys differ for Business Central minimum users and Chapter 4 Q5, Q11 and Q14. Propose an account-segment builder, match and period simulator, and a decision exercise for reporting and integration.
```

## Module 2, Unit 1 · Power BI

```text
Use unit slug power-bi. Cover Chapters 1–5 and put 5.1–5.10 into separate topic blocks within chapter 5. Index each printed question bank separately, including multiple banks for chapters 1, 3 and 4. Include connectors and storage modes, gateways, refresh, building blocks, visuals and interaction settings, accessibility, profiling, Query Editor steps, M evaluation and Table/List functions, and export options. Check key conflicts at 3.2 Q17, Chapter 4 Q11, 5.6 Q12, 5.7 Q9, 5.8 Q14 and 5.10 Q13 against the source. Supply editable lab examples for transformation previews, visual selection, profiling and publishing choices.
```

## Module 2, Unit 2 · Python

```text
Use unit slug python. Cover Chapters 1–4 and p. 427 tasks and knowledge. Distinguish Python's four collection types and cover operators, files, functions and correct spellings of string methods and NumPy generators. Provide small runnable Python examples for Pandas indexing, missing values, grouping, joins, an IQR cut-off and a train/test case. Cover chart interpretation, ACF and dual-axis pitfalls. Index every distinct printed MCQ, handle the duplicated Chapter 2 Q5, and flag Chapter 2 Q3 and Chapter 4 Q4–5. Distinguish Chapter 3 learning objectives from the body. Use in-memory synthetic data only.
```

## Module 2, Unit 3 · KNIME

```text
Use unit slug knime. Cover Chapters 1–6, all five practical cases on pp. 425–426 and the tasks and knowledge on p. 428. Map panels, node states, port shapes and colours, composition, flow variables, execution, connectors, distributed processing, transformations, modelling, views and deployment. Index all printed questions and analyse Chapter 1 Q13, Chapter 5 repeated Q6 and Q12, the repeated 2.1 header and the Chapter 6 title erratum. For each practical case propose a node sequence, port data preview, configuration decisions and verification output using synthetic data.
```
