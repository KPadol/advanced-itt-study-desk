import type { Unit } from './types'
import { fafd } from './units/fafd'
import { digitalForensics } from './units/digital-forensics'
import { rpa } from './units/rpa'
import { oracle } from './units/oracle'
import { dynamics } from './units/dynamics'
import { powerBi } from './units/power-bi'
import { python } from './units/python'
import { knime } from './units/knime'

export const modules = [
  { id: '1', title: 'Audit, risk & enterprise systems' },
  { id: '2', title: 'Data analytics & visualisation' },
] as const

export const units: Unit[] = [
  { id: 'forensic-accounting', moduleId: '1', number: 1, title: 'Forensic Accounting and Fraud Detection', description: 'Follow the evidence, test for unreported income and diagnose control failures.', icon: 'forensic', keywords: ['FAFD', 'FAIS', 'net worth', 'expenditure', 'Pillechan', 'Manavalan', 'MCA', 'GST', 'fraud triangle'], content: fafd },
  { id: 'digital-forensics', moduleId: '1', number: 2, title: 'Digital Forensics & Cyber Security', description: 'Classify incidents, preserve digital evidence and test the integrity of a forensic copy.', icon: 'shield', keywords: ['cybercrime', 'digital evidence', 'chain of custody', 'hashing', 'volatility'], content: digitalForensics },
  { id: 'robotic-process-automation', moduleId: '1', number: 3, title: 'Robotic Process Automation', description: 'Select a process, model the savings and test the controls around a finance bot.', icon: 'robot', keywords: ['RPA', 'automation', 'Selenium', 'Power Automate', 'SMTP'], content: rpa },
  { id: 'oracle-fusion', moduleId: '1', number: 4, title: 'Oracle Fusion ERP Audit', description: 'Audit the procure-to-pay and order-to-cash cycles and trace configuration changes.', icon: 'database', keywords: ['Oracle', 'P2P', 'O2C', 'three-way match', 'Audit Policies'], content: oracle },
  { id: 'dynamics-365', moduleId: '1', number: 5, title: 'Microsoft Dynamics 365', description: 'Work through Finance and Operations setup, reporting and transaction controls.', icon: 'layers', keywords: ['D365', 'general ledger', 'finance and operations', 'Dataverse', 'accounts payable'], content: dynamics },
  { id: 'power-bi', moduleId: '2', number: 1, title: 'Microsoft Power BI', description: 'Connect, shape, visualise and share data with a governed reporting workflow.', icon: 'chart', keywords: ['Power Query', 'reporting', 'DAX', 'M', 'data profiling'], content: powerBi },
  { id: 'python', moduleId: '2', number: 2, title: 'Python for Data Science', description: 'Analyse, model and visualise synthetic financial data in a runnable notebook.', icon: 'code', keywords: ['NumPy', 'Pandas', 'machine learning', 'Matplotlib', 'Seaborn'], content: python },
  { id: 'knime', moduleId: '2', number: 3, title: 'KNIME Analytics Platform', description: 'Configure and execute visual workflows for data access, analysis and deployment.', icon: 'workflow', keywords: ['nodes', 'visual workflows', 'data mining', 'scorer', 'ports'], content: knime },
]

export const chapterKey = (unit: Unit, chapterId: string) => `${unit.moduleId}/${unit.id}/${chapterId}`
export const unitPath = (unit: Unit) => `/modules/${unit.moduleId}/${unit.id}`
export const liveUnits = units.filter(unit => unit.content)

export function getUnit(moduleId?: string, unitId?: string) {
  return units.find(unit => unit.moduleId === moduleId && unit.id === unitId)
}

const unitOpeningPages: Record<string, number> = {
  'forensic-accounting': 1,
  'digital-forensics': 57,
  'robotic-process-automation': 205,
  'oracle-fusion': 223,
  'dynamics-365': 287,
  'power-bi': 1,
  python: 299,
  knime: 366,
}

export const unitOpeningPage = (unit: Unit) => unitOpeningPages[unit.id]
