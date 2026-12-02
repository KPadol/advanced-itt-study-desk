import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown, ChevronUp, CodeXml, FlaskConical, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../ui/StudyUI'
import { CodeBlock } from '../ui/CodeBlock'
import { knimeCases } from '../../data/units/knime'

function Lab({ title, children }: { title: string; children: ReactNode }) {
  return <section className="panel lab-panel simulation-lab"><header className="lab-heading"><Badge kind="workflow" /><h2><FlaskConical size={22} aria-hidden="true" />{title}</h2></header>{children}</section>
}

function Field({ name, value, change, max }: { name: string; value: number; change: (value: number) => void; max?: number }) {
  return <label className="sim-field"><span>{name}</span><input type="number" min="0" max={max} value={value} onChange={event => change(Math.min(max ?? Number.MAX_SAFE_INTEGER, Math.max(0, Number(event.target.value) || 0)))} /></label>
}

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })

function MatchLab({ dynamics = false }: { dynamics?: boolean }) {
  const [values, setValues] = useState([100, 90, 100, 250, 250, 0])
  const [matchReceipt, setMatchReceipt] = useState(true)
  const [ordered, received, invoiced, poPrice, invoicePrice, tolerance] = values
  const variance = poPrice ? Math.abs(invoicePrice - poPrice) / poPrice * 100 : invoicePrice ? Infinity : 0
  const issues = [invoiced > ordered && 'Invoice quantity exceeds the purchase order.', matchReceipt && invoiced > received && 'Invoice quantity exceeds the goods receipt.', variance > tolerance && 'Unit price differs beyond tolerance.'].filter(Boolean)
  const fields = ['PO quantity', 'Received quantity', 'Invoiced quantity', 'PO unit price (₹)', 'Invoice unit price (₹)', 'Price tolerance (%)']
  return <Lab title={dynamics ? 'Invoice matching workpaper' : 'Three-way match workpaper'}>
    <p className="muted">Adjust the PO, receipt and invoice. The workpaper checks quantities and unit prices for this synthetic transaction.</p>
    {dynamics && <label className="check-field"><input type="checkbox" checked={matchReceipt} onChange={event => setMatchReceipt(event.target.checked)} /> Include product receipt (three-way)</label>}
    <div className="calculator-grid sim-fields">{fields.map((name, index) => <Field key={name} name={name} value={values[index]} max={index === 5 ? 100 : undefined} change={value => setValues(current => current.map((item, position) => index === position ? value : item))} />)}</div>
    <div className={`sim-result ${issues.length ? 'sim-warning' : ''}`} role="status"><strong>{issues.length ? 'Review required' : 'Within the checks applied'}</strong><p>Invoice {rupees.format(invoiced * invoicePrice)} · {Number.isFinite(variance) ? `${variance.toFixed(2)}% price variance` : 'Zero PO unit price'}</p>{issues.length > 0 && <ul>{issues.map(issue => <li key={String(issue)}>{issue}</li>)}</ul>}</div>
  </Lab>
}

function RoiLab() {
  const [values, setValues] = useState([1000, 4, 12, 450, 120000, 18000])
  const [stable, setStable] = useState(true)
  const [volume, mins, exception, rate, setup, annualCost] = values
  const gross = volume * 12 * mins / 60 * (1 - exception / 100) * rate
  const net = gross - annualCost
  return <Lab title="Automation ROI workpaper"><p className="muted">Estimate the labour time released. Exceptions stay with a person and the model treats all other items as fully automated.</p>
    <label className="check-field"><input type="checkbox" checked={stable} onChange={event => setStable(event.target.checked)} /> Rules and application screens are stable</label>
    <div className="calculator-grid sim-fields">{['Items per month', 'Manual minutes per item', 'Exceptions (%)', 'Labour cost per hour (₹)', 'One-time setup (₹)', 'Annual bot cost (₹)'].map((name, index) => <Field key={name} name={name} value={values[index]} max={index === 2 ? 100 : undefined} change={value => setValues(current => current.map((item, i) => i === index ? value : item))} />)}</div>
    <div className="sim-result" role="status"><strong>{stable && net > 0 && exception <= 25 ? 'Candidate for a pilot' : 'Review the use case first'}</strong><p>Annual net benefit {rupees.format(net)} · {net > 0 ? `Payback ${(12 * setup / net).toFixed(1)} months` : 'No positive payback'}</p></div>
  </Lab>
}

const volatile = ['Registers and cache', 'RAM and live system state', 'Temporary file systems', 'Persistent disk', 'Remote logs', 'Configuration and topology', 'Archives']
function VolatilityLab() {
  const [order, setOrder] = useState([volatile[3], volatile[6], volatile[1], volatile[0], volatile[4], volatile[2], volatile[5]])
  const [checked, setChecked] = useState(false)
  function move(index: number, next: number) {
    setOrder(current => { const result = [...current]; [result[index], result[next]] = [result[next], result[index]]; return result })
    setChecked(false)
  }
  return <Lab title="Order the evidence by volatility"><p className="muted">Move the most perishable evidence to the top. Collection still depends on authority and device state.</p><ol className="sim-list">{order.map((item, index) => <li key={item}><span>{index + 1}. {item}</span><div><button type="button" className="icon-button" disabled={index === 0} aria-label={`Move ${item} up`} onClick={() => move(index, index - 1)}><ChevronUp size={17} /></button><button type="button" className="icon-button" disabled={index === order.length - 1} aria-label={`Move ${item} down`} onClick={() => move(index, index + 1)}><ChevronDown size={17} /></button></div></li>)}</ol><button type="button" className="button secondary" onClick={() => setChecked(true)}>Check order</button>{checked && <p role="status" className="sim-result">{order.every((item, i) => volatile[i] === item) ? 'Order is correct.' : `First position to review: ${order.findIndex((item, i) => volatile[i] !== item) + 1}.`}</p>}</Lab>
}

function IntegrityLab() {
  const [original, setOriginal] = useState('EX-017 | Invoice 132 | Amount 12500')
  const [copy, setCopy] = useState(original)
  const [result, setResult] = useState<{ first: string; second: string }>()
  const request = useRef(0)
  async function check() {
    const revision = ++request.current
    const hash = async (value: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))), byte => byte.toString(16).padStart(2, '0')).join('')
    const [first, second] = await Promise.all([hash(original), hash(copy)])
    if (request.current === revision) setResult({ first, second })
  }
  return <Lab title="SHA-256 evidence integrity check"><p className="muted">Compare two synthetic exhibit records. Change one digit in the copy and verify what happens to its digest.</p><div className="calculator-grid"><label className="sim-field">Recorded exhibit<textarea value={original} onChange={event => { request.current++; setOriginal(event.target.value); setResult(undefined) }} /></label><label className="sim-field">Working copy<textarea value={copy} onChange={event => { request.current++; setCopy(event.target.value); setResult(undefined) }} /></label></div><button type="button" className="button primary" onClick={() => void check()}><ShieldCheck size={18} aria-hidden="true" /> Compare digests</button>{result && <div className={`sim-result${result.first !== result.second ? ' sim-warning' : ''}`} role="status"><strong>{result.first === result.second ? 'Digests match' : 'Digests differ'}</strong><p className="sim-digest">Exhibit {result.first}<br />Copy {result.second}</p></div>}</Lab>
}

function AuditPolicy() {
  const catalog = ['Bills Payable Account', 'Require conversion rate entry', 'Bill-To Location', 'Supplier Alternate Name', 'Supplier Inactive Date']
  const [enabled, setEnabled] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [event, setEvent] = useState(catalog[0])
  const [logged, setLogged] = useState<string[]>([])
  const [status, setStatus] = useState('')
  return <Lab title="Fusion audit policy simulator"><p className="muted">Turn on auditing and choose which attributes are captured. Run a synthetic change and inspect the audit log.</p><label className="check-field"><input type="checkbox" checked={enabled} onChange={e => setEnabled(e.target.checked)} /> Audit level · Auditing</label><div className="sim-choice-grid">{catalog.map(attribute => <button type="button" className="button secondary" key={attribute} aria-pressed={selected.includes(attribute)} onClick={() => setSelected(old => old.includes(attribute) ? old.filter(item => item !== attribute) : [...old, attribute])}>{attribute}</button>)}</div><div className="workpaper-controls"><label>Change an attribute<select value={event} onChange={e => setEvent(e.target.value)}>{catalog.map(attribute => <option key={attribute}>{attribute}</option>)}</select></label><button type="button" className="button primary" onClick={() => { const captured = enabled && selected.includes(event); if (captured) setLogged(items => [...items, `${event} · Old value → New value`]); setStatus(captured ? 'Audit event recorded.' : 'Audit policy did not capture the change.') }}>Apply test change</button></div><div className="sim-result" role="status"><strong>{status || 'Audit report preview'}</strong>{logged.length > 0 && <ol>{logged.map((log, i) => <li key={i}>{log}</li>)}</ol>}</div></Lab>
}

function LedgerLab() {
  const [values, setValues] = useState(['610100', 'FIN', '021', '1001'])
  const [period, setPeriod] = useState('Open')
  const segments = ['Main account · ######', 'Business unit · &&&', 'Department · ###', 'Cost centre · ####']
  const valid = [/^\d{6}$/, /^[A-Z]{3}$/, /^\d{3}$/, /^\d{4}$/].every((mask, i) => mask.test(values[i]))
  return <Lab title="Account structure and period simulator"><p className="muted">Apply the sample segment masks. The posting test also checks the fiscal period status.</p><div className="calculator-grid">{segments.map((name, index) => <label className="sim-field" key={name}>{name}<input value={values[index]} onChange={e => setValues(current => current.map((value, i) => i === index ? e.target.value.toUpperCase() : value))} /></label>)}</div><div className="workpaper-controls"><label>Fiscal period status<select value={period} onChange={e => setPeriod(e.target.value)}><option>Open</option><option>On hold</option><option>Permanently closed</option></select></label></div><div className={`sim-result${!valid || period !== 'Open' ? ' sim-warning' : ''}`} role="status"><strong>{!valid ? 'A segment fails its format mask' : period === 'Open' ? 'Posting checks passed' : period === 'On hold' ? 'Posting blocked · can reopen' : 'Posting blocked · cannot reopen'}</strong><p className="mono sim-digest">{values.join('–')}</p></div></Lab>
}

const amounts = [['Apex', '12500'], ['Bright', '8300'], ['Apex', '5000'], ['Cedar', ''], ['Bright', 'N/A']]
const querySteps = [
  { name: 'Source', formula: 'Source', info: 'Notice the blank value and the non-numeric text.' },
  { name: 'Changed Type', formula: 'Table.TransformColumnTypes(Source, {{"Amount", Int64.Type}})', info: 'The blank is null and N/A becomes a conversion error.' },
  { name: 'Remove exceptions', formula: 'Table.SelectRows(Table.RemoveRowsWithErrors(Typed), each [Amount] <> null)', info: 'Remove exceptions from the working table and retain them separately for reconciliation.' },
  { name: 'Group by vendor', formula: 'Table.Group(Clean, {"Vendor"}, {{"Total", each List.Sum([Amount]), Int64.Type}})', info: 'Aggregate the cleaned transactions by vendor.' },
]
function QueryLab() {
  const [step, setStep] = useState(0)
  const preview = step === 0 ? amounts : step === 1 ? amounts.map(([vendor, amount]) => [vendor, amount === '' ? 'null' : amount === 'N/A' ? 'Error' : amount]) : step === 2 ? amounts.slice(0, 3) : [['Apex', '17500'], ['Bright', '8300']]
  return <Lab title="Power Query applied-steps inspector"><div className="segmented wrap" aria-label="Applied steps">{querySteps.map((item, index) => <button type="button" key={item.name} aria-pressed={step === index} onClick={() => setStep(index)}>{item.name}</button>)}</div><div className="sim-code" aria-live="polite"><CodeBlock language="Power Query M" code={querySteps[step].formula} /><p>{querySteps[step].info}</p></div><div className="table-scroll"><table><caption className="sr-only">Preview after applied step</caption><thead><tr><th>Vendor</th><th>{step === 3 ? 'Total' : 'Amount'}</th></tr></thead><tbody>{preview.map(([vendor, amount], i) => <tr key={i}><td>{vendor}</td><td className={amount === 'Error' ? 'account-error' : 'mono'}>{amount || '—'}</td></tr>)}</tbody></table></div></Lab>
}

function ProfileLab() {
  const [values, setValues] = useState([70, 12, 10, 8])
  const labels = ['Valid', 'Error', 'Empty', 'Unexpected Error']
  const total = values.reduce((sum, count) => sum + count, 0)
  return <Lab title="Data profiling simulator"><p className="muted">Change counts for the same column. Check how percentages and the error categories are represented.</p><div className="calculator-grid">{labels.map((label, index) => <Field key={label} name={`${label} rows`} value={values[index]} change={value => setValues(old => old.map((count, i) => i === index ? value : count))} />)}</div><div className="profile-bar" aria-hidden="true">{values.map((value, index) => <span key={index} style={{ flexGrow: value }} className={`profile-segment-${index}`} />)}</div><ul className="profile-legend" aria-live="polite">{labels.map((label, i) => <li key={label}><span className={`profile-segment-${i}`} />{label} <b>{total ? (100 * values[i] / total).toFixed(1) : '0.0'}%</b></li>)}</ul></Lab>
}

const demos = ['collections', 'pandas-ledger', 'classification', 'matplotlib-chart']
function PythonShortcut({ chapterId }: { chapterId: string }) {
  return <Lab title="Runnable Python notebook"><p className="muted">Open the lab for this chapter, change its data or code, and check the result in your browser.</p><Link className="button primary" to={`/python-lab?challenge=${demos[Number(chapterId) - 1] ?? 'scratch'}`}><CodeXml size={18} aria-hidden="true" /> Open chapter notebook</Link></Lab>
}

function WorkflowLab() {
  const [selected, setSelected] = useState(0)
  const [node, setNode] = useState(0)
  const [states, setStates] = useState<number[]>([])
  const example = knimeCases[selected]
  const label = ['Configure', 'Ready', 'Executed']
  const canRun = node === 0 || states[node - 1] === 2
  function advance() {
    setStates(old => { const values = [...old]; values[node] = (values[node] ?? 0) + 1; return values })
  }
  return <Lab title="KNIME workflow canvas"><div className="workpaper-controls"><label>Practical case<select value={selected} onChange={event => { setSelected(Number(event.target.value)); setNode(0); setStates([]) }}>{knimeCases.map((item, i) => <option key={item.title} value={i}>{item.title}</option>)}</select></label><button type="button" className="button secondary" onClick={() => setStates([])}>Reset workflow</button></div><p className="muted">{example.description}</p><div className="node-canvas" aria-label="Workflow nodes">{example.nodes.map((item, index) => <button type="button" className="canvas-node" key={item} aria-pressed={node === index} onClick={() => setNode(index)}><strong>{item}</strong><span className={`node-state node-state-${states[index] ?? 0}`}><span />{label[states[index] ?? 0]}</span></button>)}</div><div className="sim-result" aria-live="polite"><strong>{example.nodes[node]}</strong><p>{states[node] === 2 ? node === example.nodes.length - 1 ? example.check : 'Output is ready for the next connected node.' : canRun ? 'Configure and execute the selected node to inspect its result.' : 'Run the preceding node before executing this one.'}</p>{states[node] !== 2 && <button className="button secondary" type="button" disabled={states[node] === 1 && !canRun} onClick={advance}>{states[node] ? 'Execute node' : 'Configure node'}</button>}</div><p className="source-note">ICAI · p. {example.page}</p></Lab>
}

export function ChapterTool({ unitId, chapterId }: { unitId: string; chapterId: string }) {
  if (unitId === 'digital-forensics' && chapterId === '5') return <><VolatilityLab /><IntegrityLab /></>
  if (unitId === 'digital-forensics' && chapterId === '7') return <IntegrityLab />
  if (unitId === 'robotic-process-automation' && chapterId === '2') return <RoiLab />
  if (unitId === 'oracle-fusion' && chapterId === '1') return <MatchLab />
  if (unitId === 'oracle-fusion' && chapterId === '3') return <AuditPolicy />
  if (unitId === 'dynamics-365' && chapterId === '4') return <LedgerLab />
  if (unitId === 'dynamics-365' && chapterId === '5') return <MatchLab dynamics />
  if (unitId === 'power-bi' && chapterId === '3') return <QueryLab />
  if (unitId === 'power-bi' && chapterId === '5') return <ProfileLab />
  if (unitId === 'python') return <PythonShortcut chapterId={chapterId} />
  if (unitId === 'knime' && ['2', '5', '6'].includes(chapterId)) return <WorkflowLab />
  return null
}
