import type { Question } from '../types'

type Entry = [prompt: string, options: string[], answer: number, explanation: string, page: string, trap?: string]

function bank(chapterId: string, source: Question['source'], entries: Entry[]): Question[] {
  return entries.map(([prompt, options, answer, explanation, page, trap], index) => ({
    id: `${chapterId}-${source}-${index + 1}`, chapterId, source, prompt, options, answer, explanation, page, trap,
  }))
}

export const questions = [
  ...bank('1', 'textbook', [
    ['For ascertaining the ownership and value of vehicles owned', ['RC Book is considered', 'Insurance is considered', 'Details from Vahan Portal is considered', 'All of the above'], 3, 'RC and insurance are discussed in the vehicle stage. Chapter 4 adds Vahan as corroboration of the registered vehicle and owner.', '11, 13, 50', 'The question draws on Chapter 4 as well as Chapter 1. Vehicle records have different evidential roles; registration by itself does not establish market value.'],
    ['The credibility of a person is well ascertained from the (Choose the Most appropriate answer)', ['Life Insurance-Sum assured', 'Village office-Income Certificate', 'Credit Card-Credit Limit', 'Demat Account Statement'], 2, 'The text identifies the credit limit and issuer assessment in the credit-card statements stage.', '11, 13'],
    ['Living Expenses of a person include\n1. Payment for Utilities\n2. Payment for Repair of House\n3. Investment in Shares\n4. Donations, Charity', ['1 Only', 'All of the above', '1,2 and 3 only', '1 and 4 only'], 3, 'The living-expense list expressly includes utilities, insurance and donations. The chapter handles securities and home improvements separately.', '10–11, 14', 'Match the textbook list. It explicitly names 1 and 4 here. Home repairs can be a living expense in ordinary usage, but are absent from this printed list.'],
    ['In Expenditure theory, the excess of Cash uses over Cash sources reflects', ['Estimated Funds from Unknown Sources', 'Cash inflows from operations', 'Net Income from Operations', 'Funds from Operations'], 0, 'Subtract total cash sources from total cash uses to estimate unexplained funds.', '7–8, 14'],
    ['Background of the person is deeply analysed in which of the following methods of investigation (Choose the most appropriate one)', ['Investigation using Intelligence', 'Investigation using Financial Data', 'Ratio Analysis', 'Investigation using CAAT tools'], 0, 'Background is the first intelligence stage. It includes education, relevant past incidents and family background.', '12, 14'],
  ]),
  ...bank('2', 'textbook', [
    ['As per Section______ of the Insurance Act, 1938 IRDAI can direct investigation into the affairs of an insurer', ['31', '32', '33', '34'], 2, 'The chapter identifies Section 33 as the investigation provision.', '17, 30'],
    ['Section 69C of the Income Tax Act,1961 Covers', ['Unexplained Expenditure', 'Unexplained Money', 'Unexplained Investments', 'Cash Credits'], 0, 'The textbook mapping is 69C for expenditure, 69A for money, 69 for investment and 68 for cash credits.', '17, 30'],
    ['FAIS 140 Deals with', ['Applying Hypothesis', 'Engaging with Agencies', 'Conducting Interviews', 'Review and Supervision'], 0, 'FAIS 140 uses a hypothesis to direct work and evidence gathering. The other choices correspond to 240, 340 and 350.', '18, 20–21, 30'],
    ['Extent of Supervision as per FAIS 350 Depends on (Choose the most appropriate answer)\n1. Nature of Company and its size\n2. Nature of assigned work\n3. Knowledge, skill of each team member\n4. Nature, size of data', ['1,2,3 and 4', '1,2 and 3', '1 and 2 Only', '2 and 3 Only'], 0, 'Page 26 lists all four factors.', '26, 30', 'Data nature and size is an explicit factor alongside the entity, task and team.'],
    ['As laid down in FAIS 360 when the Testification happens before a competent authority (Choose the most appropriate answer)', ['Primary Duty is towards the Stakeholder who has appointed the Forensic Accountant', 'Primary Duty is towards the Entity for whom the assignment is carried out', 'Primary Duty is towards the Competent authority to whom the Testification happens', 'Primary Duty is towards the Top Management of the entity for whom assignment is carried out'], 2, 'FAIS 360 gives the competent authority the primary duty and limits testimony to evidence gathered during the assignment.', '26, 30', 'The appointing stakeholder and the competent authority can be different parties.'],
  ]),
  ...bank('3', 'textbook', [
    ['The Fraud Scheme where the money collected from the new investors are used for paying the old investors is (Choose the Most Appropriate Answer)', ['Pyramid Scheme', 'Ponzi Scheme', 'Money Laundering', 'Deposit Scheme'], 1, 'The Ponzi form uses contributions from new investors to pay earlier investors without legitimate returns.', '35, 38'],
    ['A Fraud Scheme wherein Investors at each stage, charge a fee called initiation fee, which is paid by next layer of investors-a portion of the same is paid to the ones at the top layer and a portion is given to them is known as', ['Pyramid Scheme', 'Ponzi Scheme', 'Money Laundering', 'Deposit Scheme'], 0, 'Layered recruitment and sharing the new layer’s initiation fees are the identifying signals.', '36, 38'],
    ['Commonly used Forensic Accounting Softwares include all except', ['Caseware Idea', 'Zauba Corp', 'Ocrolus', 'Fraud Finder'], 1, 'Chapter 4 lists CaseWare IDEA, Ocrolus and Fraudfindr as software. It describes Zauba Corp as a business-information site.', '38–39, 49', 'This Chapter 3 question jumps to Chapter 4. “Fraud Finder” is the option’s spelling of the software listed as Fraudfindr.'],
  ]),
  ...bank('4', 'textbook', [
    ['To get the Company Master Information from the MCA portal (Choose the most appropriate answer)', ['One need to be a registered user in the Portal', 'One need not be a registered user in the Portal', 'One need to have a valid DIN', 'One need to be a professional of ICAI, ICSI or ICMAI.'], 1, 'Company master information is available to guests. Filed documents follow a separate registration and fee process in the text.', '42–44, 51', 'Distinguish guest master-data lookup from paid access to company documents.'],
    ['To access details of a registered person under GST in GST Portal, (Choose the Most Appropriate Answer)', ['GSTIN is mandatory', 'PAN is sufficient', 'GSTIN along with OTP to the registered person’s Mobile number is needed', 'GST Portal user ID and password of the registered person is needed.'], 1, 'The study material says one can use PAN or the full GSTIN and that guests can view this information.', '44, 46, 51', 'A full GSTIN is one route. The question asks which option is sufficient.'],
  ]),
  ...bank('5', 'textbook', [
    ['The Additional factor included in Fraud Diamond apart from the ones which are there in Fraud Triangle is', ['Opportunity', 'Incentive', 'Rationalisation', 'Capability'], 3, 'Capability is the fourth factor and covers position, expertise, managing stress and deception.', '54–56'],
    ['Seggregation of Duties would prevent which one of the dimensions within fraud diamond to happen', ['Opportunity', 'Incentive', 'Rationalisation', 'Capability'], 0, 'Segregation breaks the opportunity by requiring more than one person for a complete process.', '55–56'],
    ['Rationalisation in Fraud Triangle refers to', ['The inner urge within a person that what that person is doing is right', 'The factors leading the person to commit a fraud', 'Weak internal controls within the organisation promoting a fraud', 'Poor tone at the top leading to a fraud'], 0, 'Rationalisation is self-justification. Pressure is incentive, and weak controls can create opportunity.', '52–53, 56'],
  ]),
  ...bank('1', 'practice', [
    ['What is the estimated unreported income for Baburao in FY 2019–20 after the demonstrated cash hoard adjustment?', ['₹14,87,519', '₹10,22,519', '₹23,17,621', '₹38,05,140'], 1, '₹38,05,140 − ₹4,65,000 − ₹23,17,621 = ₹10,22,519.', '4–5', 'Apply the prior-period cash hoard once. The unadjusted result is ₹14,87,519.'],
    ['Using Manavalan’s inputs as listed, what are the estimated funds from unknown sources?', ['₹13,40,000', '₹30,40,250', '₹17,00,250', '₹16,15,250'], 2, 'Cash uses of ₹30,40,250 less sources of ₹13,40,000 equals ₹17,00,250.', '9'],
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
