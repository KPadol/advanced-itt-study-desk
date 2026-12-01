import type { Unit } from './types'
import { fafd } from './units/fafd'

export const modules = [
  { id: '1', title: 'Audit, risk & enterprise systems' },
  { id: '2', title: 'Data analytics & visualisation' },
] as const

export const units: Unit[] = [
  { id: 'forensic-accounting', moduleId: '1', number: 1, title: 'Forensic Accounting and Fraud Detection', description: 'Follow the evidence, test for unreported income and diagnose control failures.', icon: 'forensic', keywords: ['FAFD', 'FAIS', 'net worth', 'expenditure', 'Pillechan', 'Manavalan', 'MCA', 'GST', 'fraud triangle'], content: fafd },
  { id: 'digital-forensics', moduleId: '1', number: 2, title: 'Digital Forensics & Cyber Security', description: 'Digital evidence, investigative process and security fundamentals.', icon: 'shield', keywords: ['cybercrime', 'digital evidence'] },
  { id: 'robotic-process-automation', moduleId: '1', number: 3, title: 'Robotic Process Automation', description: 'Automation in finance and accounts.', icon: 'robot', keywords: ['RPA', 'automation'] },
  { id: 'oracle-fusion', moduleId: '1', number: 4, title: 'Oracle Fusion ERP Audit', description: 'Audit the procure-to-pay and order-to-cash cycles.', icon: 'database', keywords: ['Oracle', 'P2P', 'O2C'] },
  { id: 'dynamics-365', moduleId: '1', number: 5, title: 'Microsoft Dynamics 365', description: 'Finance and Operations capabilities and workflows.', icon: 'layers', keywords: ['D365', 'general ledger', 'finance and operations'] },
  { id: 'power-bi', moduleId: '2', number: 1, title: 'Microsoft Power BI', description: 'Connect, shape and visualise data in Power BI.', icon: 'chart', keywords: ['Power Query', 'reporting', 'DAX'] },
  { id: 'python', moduleId: '2', number: 2, title: 'Python for Data Science', description: 'Analyse, model and visualise data with Python.', icon: 'code', keywords: ['NumPy', 'Pandas', 'machine learning', 'Matplotlib'] },
  { id: 'knime', moduleId: '2', number: 3, title: 'KNIME Analytics Platform', description: 'Build visual workflows for data access and analysis.', icon: 'workflow', keywords: ['nodes', 'visual workflows', 'data mining'] },
]

export const chapterKey = (unit: Unit, chapterId: string) => `${unit.moduleId}/${unit.id}/${chapterId}`
export const unitPath = (unit: Unit) => `/modules/${unit.moduleId}/${unit.id}`
export const liveUnits = units.filter(unit => unit.content)

export function getUnit(moduleId?: string, unitId?: string) {
  return units.find(unit => unit.moduleId === moduleId && unit.id === unitId)
}
