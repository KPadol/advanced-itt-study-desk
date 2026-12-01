import { useState } from 'react'
import { Calculator, CircleCheck, ListTree } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { Badge } from '../ui/StudyUI'
import type { Chapter } from '../../data/types'
import { calculateNetWorth, expenditureCases, netWorthCases, netWorthLabels, ratioCases } from '../../data/units/fafd-workpapers'

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })

export function TopicLab({ lab }: { lab: Chapter['lab'] }) {
  const [groupIndex, setGroup] = useState(0)
  const [itemIndex, setItem] = useState(0)
  const group = lab.groups[groupIndex]
  const item = group.items[itemIndex]
  return <section className="panel lab-panel">
    <header className="lab-heading"><Badge kind={lab.kind} /><h2><ListTree size={22} aria-hidden="true" />{lab.title}</h2></header>
    {lab.groups.length > 1 && <div className="segmented wrap" aria-label="Lab topic">{lab.groups.map((entry, index) => <button key={entry.label} type="button" aria-pressed={index === groupIndex} onClick={() => { setGroup(index); setItem(0) }}>{entry.label}</button>)}</div>}
    <div className="lab-layout">
      <div className="lab-steps" aria-label={group.label}>{group.items.map((entry, index) => <button type="button" aria-pressed={index === itemIndex} key={entry.label} onClick={() => setItem(index)}><span>{String(index + 1).padStart(2, '0')}</span>{entry.label}</button>)}</div>
      <AnimatePresence mode="wait"><motion.div key={`${groupIndex}/${itemIndex}`} className="lab-detail" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .12 }} aria-live="polite"><p className="eyebrow">{group.label}</p><h3>{item.label}</h3><p>{item.detail}</p></motion.div></AnimatePresence>
    </div>
  </section>
}

function NumericField({ label, value, onChange, unit = '₹' }: { label: string; value: number; onChange: (value: number) => void; unit?: string }) {
  return <label className="number-field"><span>{label}</span><span className="number-input"><small>{unit}</small><input type="number" step="any" value={value} onChange={event => onChange(Number(event.target.value) || 0)} /></span></label>
}

function Result({ label, value }: { label: string; value: string }) {
  return <div className="workpaper-result" aria-live="polite"><CircleCheck size={21} aria-hidden="true" /><span>{label}</span><strong>{value}</strong></div>
}

function NetWorth({ selected, period }: { selected: number; period: number }) {
  const preset = netWorthCases[selected]
  const base = preset.periods[period]
  const [values, setValues] = useState(base.amounts)
  const [useHoard, setUseHoard] = useState(true)
  const { opening, closing, change, gross, adjustedGross, unreported } = calculateNetWorth(values.map((value, index) => index === 5 && !useHoard ? 0 : value))
  const rows: [string, number][] = [['Opening net worth', opening], ['Closing net worth', closing], ['Increase in net worth', change], ['Gross income before cash hoard', gross], ['Adjusted gross income', adjustedGross]]
  return <>
    <p className="muted">{preset.detail}</p>
    <div className="calculator-grid">{netWorthLabels.map((label, index) => <NumericField key={label} label={label} value={values[index]} onChange={value => setValues(current => current.map((original, i) => i === index ? value : original))} />)}</div>
    <label className="check-field"><input type="checkbox" checked={useHoard} onChange={event => setUseHoard(event.target.checked)} /> Apply prior-period cash hoard adjustment</label>
    <ol className="ledger-lines" aria-label="Calculation steps">{rows.map(([label, value]) => <li key={label}><span>{label}</span><strong>{money.format(value)}</strong></li>)}</ol>
    <Result label="Estimated unreported income" value={money.format(unreported)} /><p className="source-note">ICAI FAFD · pp. {preset.page}</p>
  </>
}

function Expenditure({ selected }: { selected: number }) {
  const preset = expenditureCases[selected]
  const [sources, setSources] = useState(preset.sources)
  const [uses, setUses] = useState(preset.uses)
  const totalSources = sources.reduce((sum, item) => sum + item.value, 0)
  const totalUses = uses.reduce((sum, item) => sum + item.value, 0)
  const columns = [
    { title: 'Cash sources', lines: sources, change: setSources, total: totalSources },
    { title: 'Cash uses', lines: uses, change: setUses, total: totalUses },
  ]
  return <><p className="muted">FY 2022–23. Add opening bank balance to sources and closing bank balance to uses. Subtract total sources from total uses.</p>
    <div className="calculator-grid expenditure-grid">{columns.map(column => <fieldset key={column.title}><legend>{column.title}</legend>{column.lines.map((line, index) => <NumericField key={line.label} label={line.label} value={line.value} onChange={value => column.change(current => current.map((item, i) => i === index ? { ...item, value } : item))} />)}<div className="ledger-total"><span>Total</span><strong>{money.format(column.total)}</strong></div></fieldset>)}</div>
    <Result label="Estimated funds from unknown sources" value={money.format(totalUses - totalSources)} /><p className="source-note">ICAI FAFD · p. {preset.page}</p>
  </>
}

export function InvestigationWorkpaper() {
  const [method, setMethod] = useState<'worth' | 'expenditure'>('worth')
  const [selected, setSelected] = useState(0)
  const [period, setPeriod] = useState(0)
  const [reset, setReset] = useState(0)
  const cases = method === 'worth' ? netWorthCases : expenditureCases
  return <section className="panel lab-panel">
    <header className="lab-heading"><Badge kind="workflow" /><h2><Calculator size={23} aria-hidden="true" />Unreported income workpaper</h2></header>
    <div className="segmented wrap" aria-label="Calculation method"><button type="button" aria-pressed={method === 'worth'} onClick={() => { setMethod('worth'); setSelected(0) }}>Net Worth Theory</button><button type="button" aria-pressed={method === 'expenditure'} onClick={() => { setMethod('expenditure'); setSelected(0) }}>Expenditure Theory</button></div>
    <div className="workpaper-controls"><label>Case<select value={selected} onChange={event => setSelected(Number(event.target.value))}>{cases.map((preset, i) => <option value={i} key={preset.title}>{preset.title}</option>)}</select></label>
      {method === 'worth' && <label>Financial year<select value={period} onChange={event => setPeriod(Number(event.target.value))}>{netWorthCases[0].periods.map((item, i) => <option key={item.period} value={i}>{item.period}</option>)}</select></label>}
      <button type="button" className="button secondary" onClick={() => setReset(value => value + 1)}>Reset inputs</button></div>
    {method === 'worth' ? <NetWorth key={`${selected}/${period}/${reset}`} selected={selected} period={period} /> : <Expenditure key={`${selected}/${reset}`} selected={selected} />}
  </section>
}

export function RatioWorkpaper() {
  const [rows, setRows] = useState(ratioCases)
  return <section className="panel lab-panel"><header className="lab-heading"><Badge kind="workflow" /><h2><Calculator size={23} aria-hidden="true" />Jewellery receivables analysis</h2></header>
    <p className="muted">Trade receivables ÷ revenue from operations × 100. Enter amounts in ₹ crore.</p>
    {rows.map((row, index) => <div className="ratio-row" key={row.period}><h3 className="mono">{row.period}</h3><div className="calculator-grid">{(['receivables', 'sales'] as const).map(field => <NumericField key={field} label={field === 'receivables' ? 'Trade receivables' : 'Revenue from operations'} unit="Cr" value={row[field]} onChange={value => setRows(current => current.map((item, i) => i === index ? { ...item, [field]: value } : item))} />)}</div><Result label="Receivables to sales" value={row.sales ? `${(100 * row.receivables / row.sales).toFixed(2)}%` : 'Undefined'} /></div>)}
    <p className="source-note">ICAI FAFD · pp. 46–47</p><button type="button" className="button secondary" onClick={() => setRows(ratioCases)}>Reset inputs</button></section>
}

export function FraudModel() {
  const dimensions = ['Opportunity', 'Incentive', 'Rationalisation', 'Capability']
  const [diamond, setDiamond] = useState(false)
  const [present, setPresent] = useState<string[]>([])
  const active = dimensions.slice(0, diamond ? 4 : 3)
  const missing = active.filter(item => !present.includes(item))
  return <section className="panel lab-panel"><header className="lab-heading"><Badge kind="rule" /><h2>Fraud Triangle and Diamond</h2></header>
    <div className="segmented" aria-label="Fraud model"><button type="button" aria-pressed={!diamond} onClick={() => setDiamond(false)}>Triangle</button><button type="button" aria-pressed={diamond} onClick={() => setDiamond(true)}>Diamond</button></div>
    <div className="dimension-list">{active.map(item => <button type="button" key={item} aria-pressed={present.includes(item)} onClick={() => setPresent(current => current.includes(item) ? current.filter(value => value !== item) : [...current, item])}><CircleCheck size={17} aria-hidden="true" />{item}</button>)}</div>
    <p className="lab-detail" aria-live="polite">{missing.length ? `Missing factors in the textbook model: ${missing.join(', ')}.` : 'All factors in this model are present. Investigate the underlying evidence before drawing a conclusion.'}</p>
  </section>
}
