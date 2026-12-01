import { useEffect, useRef, useState } from 'react'
import { CodeXml, Play, RotateCcw, Square, Terminal } from 'lucide-react'
import { pythonChallenges } from '../../data/python-challenges'

type WorkerReply = { type: 'ready' } | { type: 'result'; output: string; passed?: boolean } | { type: 'failure'; output: string; message: string }

export default function PythonLab() {
  const [selected, setSelected] = useState(0)
  const [code, setCode] = useState(pythonChallenges[0].code)
  const [output, setOutput] = useState('')
  const [feedback, setFeedback] = useState('')
  const [phase, setPhase] = useState<'idle' | 'loading' | 'running'>('idle')
  const worker = useRef<Worker | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const challenge = pythonChallenges[selected]
  const busy = phase !== 'idle'

  useEffect(() => () => {
    window.clearTimeout(timer.current)
    worker.current?.terminate()
  }, [])

  function stop(message: string) {
    clearTimeout(timer.current)
    worker.current?.terminate()
    worker.current = null
    setPhase('idle'); setFeedback(message)
  }

  function choose(index: number) {
    setSelected(index); setCode(pythonChallenges[index].code); setOutput(''); setFeedback('')
  }

  function run(check?: string) {
    if (busy || !code.trim()) return
    setOutput(''); setFeedback(''); setPhase('loading')
    let instance: Worker
    try { instance = worker.current ?? new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module' }) }
    catch { setPhase('idle'); setFeedback('This browser could not start the Python worker.'); return }
    worker.current = instance
    instance.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
      window.clearTimeout(timer.current)
      if (data.type === 'ready') {
        setPhase('running')
        timer.current = window.setTimeout(() => stop('Stopped after 8 seconds. Check for an endless loop.'), 8000)
        return
      }
      setPhase('idle')
      setOutput(data.type === 'failure' ? `${data.output}${data.message}` : data.output)
      if (data.type === 'failure') {
        stop('Python returned an error.')
      } else {
        setFeedback(data.passed === undefined ? 'Run complete.' : data.passed ? 'Challenge solved.' : 'Keep investigating. The result is different from the expected value.')
      }
    }
    instance.onerror = () => stop('Python could not load. Refresh the page and try again.')
    timer.current = window.setTimeout(() => stop('Python took too long to load. Try again.'), 90_000)
    instance.postMessage({ code, check, indexURL: new URL(`${import.meta.env.BASE_URL}assets/pyodide/`, window.location.origin).href })
  }

  return <><header className="page-heading"><p className="eyebrow"><CodeXml size={16} aria-hidden="true" /> Practice lab</p><h1>Python playground</h1><p className="muted">Run Python in your browser and test your code on short audit challenges.</p></header>
    <section className="panel standalone python-panel"><div className="python-bar"><label>Challenge<select value={selected} disabled={busy} onChange={event => choose(Number(event.target.value))}>{pythonChallenges.map((item, index) => <option key={item.id} value={index}>{item.title}</option>)}</select></label><button type="button" disabled={busy} className="button secondary" onClick={() => choose(selected)}><RotateCcw size={16} aria-hidden="true" /> Reset code</button></div><p className="python-instruction">{challenge.instruction}</p>
    <div className="python-grid"><label className="python-editor"><span>Python editor</span><textarea spellCheck={false} autoCapitalize="off" autoComplete="off" value={code} onChange={event => setCode(event.target.value)} onKeyDown={event => { if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); run() } }} /></label>
      <section className="python-console" aria-label="Python output"><h2><Terminal size={17} aria-hidden="true" /> Output</h2><pre tabIndex={0}>{output || 'Output appears here after a run.'}</pre></section></div>
    <div className="quiz-actions"><button type="button" className="button primary" disabled={busy || !code.trim()} onClick={() => run()}><Play size={16} aria-hidden="true" /> Run code</button>{challenge.check && <button type="button" className="button secondary" disabled={busy || !code.trim()} onClick={() => run(challenge.check)}>Check challenge</button>}{busy && <button type="button" className="button secondary" onClick={() => stop('Run stopped.')}><Square size={16} aria-hidden="true" />Stop</button>}</div>
    <p className="python-feedback" role="status">{phase === 'loading' ? 'Loading Python…' : phase === 'running' ? 'Running…' : feedback}</p>
    </section></>
}
