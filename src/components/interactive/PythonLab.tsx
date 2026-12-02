import '../../styles/python-studio.css'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { BookOpen, Check, CircleCheck, CodeXml, Download, FilePlus2, FileUp, FlaskConical, Play, RotateCcw, Search, Share2, Square, Terminal, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useProgress } from '../../app/progress'
import { useSharing } from '../../app/sharing'
import { pythonChallenges } from '../../data/python-challenges'
import { pythonTasks, taskLevels } from '../../data/python-tasks'
import type { PythonTrial, TaskLevel } from '../../data/python-tasks'
import { readSharedCode, shareCodeLimit } from '../../data/social'
import { CodeBlock, CopyButton } from '../ui/CodeBlock'
import { PythonEditor } from './PythonEditor'
import workerUrl from './python.worker?worker&url'
import type { PythonReply, PythonRun } from './python-output'

type Task = { id: string; title: string; instruction: string; code: string; trials?: PythonTrial[]; level?: TaskLevel }
type EditorFile = { id: string; name: string; code: string; starter: string; task?: Task }

const maxFile = 100_000
const PythonHandbook = lazy(() => import('./PythonHandbook').then(module => ({ default: module.PythonHandbook })))
const tasks = [...pythonTasks, ...pythonChallenges]
const taskLookup = new Map<string, Task>(tasks.map(task => [task.id, task]))
const scratch = taskLookup.get('scratch')!
const filename = (name: string) => name.replace(/[^a-z0-9_.-]/gi, '_').replace(/\.py$/i, '').slice(0, 105) + '.py'
const sourceText = (code: string) => code.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
const taskFile = (task: Task): EditorFile => ({ id: task.id, name: filename(task.id), code: task.code, starter: task.code, task })

export default function PythonLab() {
  const [params, setParams] = useSearchParams()
  const taskId = params.get('challenge') || pythonTasks[0].id
  const shared = params.get('shared')
  const from = params.get('from')
  const firstTask = taskLookup.get(taskId) ?? scratch
  const [files, setFiles] = useState<EditorFile[]>(() => [taskFile(firstTask)])
  const [active, setActive] = useState(firstTask.id)
  const [level, setLevel] = useState<TaskLevel>(firstTask.level ?? taskLevels[0])
  const [filter, setFilter] = useState('')
  const [onlyOpen, setOnlyOpen] = useState(false)
  const [handbook, setHandbook] = useState(false)
  const [stdin, setStdin] = useState('')
  const [output, setOutput] = useState('')
  const [plot, setPlot] = useState<string>()
  const [checks, setChecks] = useState<boolean[]>()
  const [position, setPosition] = useState('Ln 1, Col 1')
  const [status, setStatus] = useState('')
  const [phase, setPhase] = useState<'idle' | 'loading' | 'running'>('idle')
  const worker = useRef<Worker | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const picker = useRef<HTMLInputElement>(null)
  const { progress, completePythonTask } = useProgress()
  const { share } = useSharing()
  const done = new Set(progress.pythonTasks)
  const current = files.find(file => file.id === active) ?? files[0]
  const busy = phase !== 'idle'
  const sample = current.task?.trials?.[0]
  const sampleInput = sample?.input === undefined ? undefined : JSON.stringify(sample.input)
  const tokens = filter.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const visible = pythonTasks.filter(task => task.level === level && (!onlyOpen || !done.has(task.id))
    && tokens.every(token => `${task.title} ${task.instruction}`.toLowerCase().includes(token)))

  useEffect(() => () => {
    window.clearTimeout(timer.current)
    worker.current?.terminate()
  }, [])

  function stop(message = '') {
    window.clearTimeout(timer.current)
    worker.current?.terminate()
    worker.current = null
    setPhase('idle')
    setStatus(message)
  }

  function clearRun() {
    stop()
    setOutput(''); setPlot(undefined); setChecks(undefined); setPosition('Ln 1, Col 1')
  }

  function openFile(file: EditorFile) {
    clearRun()
    setFiles(current => current.some(item => item.id === file.id) ? current : [...current, file])
    setActive(file.id)
  }

  useEffect(() => {
    if (!shared || !from) {
      const task = taskLookup.get(taskId)
      if (task) {
        openFile(taskFile(task))
        if (task.level) setLevel(task.level)
      }
      return
    }
    let live = true
    if (!/^[a-z0-9_]{3,20}~[a-z0-9_]{3,20}$/.test(from) || !/^[A-Za-z0-9]{20}$/.test(shared)) {
      setStatus('This shared Python file is unavailable.')
      return
    }
    setStatus('Loading shared file…')
    void readSharedCode(from, shared).then(message => {
      if (!live) return
      const code = sourceText(message.text)
      openFile({ id: `shared-${shared}`, name: filename(message.title), code, starter: code, task: taskLookup.get(message.task) })
      setStatus('Shared file opened in the editor.')
    }).catch(() => { if (live) setStatus('Couldn’t open this shared file. Check the friendship and try again.') })
    return () => { live = false }
  }, [taskId, shared, from])

  function choose(task: Task) {
    openFile(taskFile(task))
    if (task.level) setLevel(task.level)
    setParams({ challenge: task.id }, { replace: true })
  }

  function changeCode(code: string) {
    setFiles(previous => previous.map(file => file.id === current.id ? { ...file, code } : file))
  }

  function closeFile(file: EditorFile) {
    if (files.length === 1) return
    if (file.code !== file.starter && !window.confirm(`Close ${file.name} and discard your edits?`)) return
    const remaining = files.filter(item => item.id !== file.id)
    if (file.id === active) {
      clearRun()
      setActive(remaining[remaining.length - 1].id)
    }
    setFiles(remaining)
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!/\.py$/i.test(file.name) || file.size > maxFile) {
      setStatus('Choose a .py file under 100 KB.')
      return
    }
    try {
      const code = sourceText(await file.text())
      openFile({ id: crypto.randomUUID(), name: filename(file.name), code, starter: code })
    } catch { setStatus('Couldn’t read this Python file.') }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([current.code], { type: 'text/x-python;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = current.name
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function run(check = false) {
    if (worker.current || !current.code.trim() || (check && !current.task?.trials)) return
    setOutput(''); setPlot(undefined); setChecks(undefined); setStatus(''); setPhase('loading')
    const task = current.task
    let instance: Worker
    try {
      // A data worker has an opaque origin and cannot read the signed-in workspace’s storage.
      const moduleUrl = new URL(workerUrl, location.href).href
      const isolated = 'data:text/javascript,' + encodeURIComponent(`import ${JSON.stringify(moduleUrl)};`)
      instance = new Worker(isolated, { type: 'module' })
    } catch { stop('This browser could not start isolated Python.'); return }
    worker.current = instance
    instance.onmessage = ({ data }: MessageEvent<PythonReply>) => {
      if (worker.current !== instance) return
      window.clearTimeout(timer.current)
      if (data.type === 'ready') {
        setPhase('running')
        timer.current = window.setTimeout(() => stop('Stopped after 12 seconds. Check for a loop that never finishes.'), 12_000)
        return
      }
      if (data.type === 'failure') {
        setOutput(`${data.output}${data.message}`)
        stop(data.trial ? `Python stopped on test ${data.trial}.` : 'Python returned an error.')
        return
      }
      setOutput(data.output)
      setPlot(data.image)
      setChecks(data.checks)
      if (!data.checks) { stop('Run complete.'); return }
      const passed = data.checks.filter(Boolean).length
      const solved = passed === data.checks.length
      stop(solved ? 'All checks passed.' : `${passed} of ${data.checks.length} checks passed. Compare your output with the target.`)
      if (solved && task && !done.has(task.id)) void completePythonTask(task.id).catch(() => {})
    }
    instance.onerror = () => { if (worker.current === instance) stop('Couldn’t load isolated Python. Try running again.') }
    timer.current = window.setTimeout(() => stop('Python took too long to load. Try again.'), 90_000)
    const payload: PythonRun = { code: current.code, stdin: sampleInput ?? stdin, trials: check ? task?.trials : undefined,
      indexURL: new URL(`${import.meta.env.BASE_URL}assets/pyodide/`, location.origin).href }
    instance.postMessage(payload)
  }

  return <>
    <header className="page-heading python-page-heading"><h1>Python playground</h1></header>
    <section className="python-ide" aria-label="Python workspace">
      <div className="python-toolbar">
        <div className="python-file-actions">
          <button type="button" onClick={() => openFile({ id: crypto.randomUUID(), name: 'untitled.py', code: '', starter: '' })} title="New Python file" aria-label="New Python file"><FilePlus2 size={17} aria-hidden="true" /></button>
          <button type="button" onClick={() => picker.current?.click()} title="Import .py file" aria-label="Import .py file"><FileUp size={17} aria-hidden="true" /></button>
          <button type="button" onClick={download} title="Export .py file" aria-label="Export .py file"><Download size={17} aria-hidden="true" /></button>
          <button type="button" onClick={() => {
            if (current.code.length > shareCodeLimit) { setStatus('Shared Python files can contain up to 32,000 characters.'); return }
            share({ kind: 'code', title: current.name, text: current.code, task: current.task?.id })
          }} disabled={!current.code.trim()} title="Share Python file" aria-label="Share Python file"><Share2 size={17} aria-hidden="true" /></button>
          <input type="file" accept=".py,text/x-python" aria-label="Choose a Python file" hidden ref={picker} onChange={importFile} />
        </div>
        <div className="python-run-actions">
          <button type="button" className="python-run" disabled={busy || !current.code.trim()} onClick={() => run()} title="Run code (Ctrl or Cmd + Enter)"><Play size={16} aria-hidden="true" /> Run</button>
          {sample && <button type="button" disabled={busy || !current.code.trim()} onClick={() => run(true)} title="Check task (Ctrl or Cmd + Shift + Enter)"><FlaskConical size={16} aria-hidden="true" /> Check</button>}
          {busy && <button type="button" onClick={() => stop('Run stopped.')}><Square size={15} aria-hidden="true" /> Stop</button>}
        </div>
        <button type="button" className="python-book-button" aria-label="Open Python handbook" title="Python handbook" onClick={() => setHandbook(true)}><BookOpen size={20} aria-hidden="true" /></button>
      </div>
      <div className="python-ide-body">
        <aside className="python-explorer" aria-label="Task explorer">
          <header><h2>Tasks</h2><span>{pythonTasks.length}</span></header>
          <label className="python-filter"><span className="sr-only">Task level</span><select value={level} onChange={event => setLevel(event.target.value as TaskLevel)}>{taskLevels.map(item => <option key={item}>{item}</option>)}</select></label>
          <label className="python-filter"><Search size={14} aria-hidden="true" /><span className="sr-only">Search tasks in this level</span><input type="search" value={filter} placeholder="Search this level" onChange={event => setFilter(event.target.value)} /></label>
          <label className="python-unsolved"><input type="checkbox" checked={onlyOpen} onChange={event => setOnlyOpen(event.target.checked)} /> Unsolved only</label>
          <div className="python-task-list">
            {visible.length ? visible.map(task => <button type="button" aria-current={current.task?.id === task.id ? 'page' : undefined} key={task.id} onClick={() => choose(task)}>
              {done.has(task.id) ? <CircleCheck size={15} aria-label="Solved" /> : <CodeXml size={15} aria-hidden="true" />} <span>{task.title}</span>
            </button>) : <p>No tasks match.</p>}
          </div>
          <label className="python-filter demo-select"><span className="sr-only">Chapter notebooks</span><select value={pythonChallenges.some(item => item.id === current.task?.id) ? current.task?.id : ''} onChange={event => {
            const task = taskLookup.get(event.target.value)
            if (task) choose(task)
          }}><option value="">Chapter notebooks</option>{pythonChallenges.map(notebook => <option value={notebook.id} key={notebook.id}>{notebook.title}</option>)}</select></label>
        </aside>
        <div className="python-workbench">
          <div className="python-tabs" aria-label="Open Python files">
            {files.map(file => <div className="python-tab" data-active={file.id === current.id} key={file.id}>
              <button type="button" aria-pressed={file.id === current.id} onClick={() => { if (file.id !== current.id) { clearRun(); setActive(file.id) } }}>
                <CodeXml size={14} aria-hidden="true" /> {file.name}{file.code !== file.starter && <span className="python-dirty" aria-label="Edited" />}
              </button>
              {files.length > 1 && <button type="button" aria-label={`Close ${file.name}`} onClick={() => closeFile(file)}><X size={14} aria-hidden="true" /></button>}
            </div>)}
          </div>
          <div className="python-edit-area">
            <PythonEditor key={current.id} code={current.code} onEdit={changeCode} onPosition={setPosition} onRun={() => run()} onCheck={() => run(true)} />
            {current.task && <aside className="python-brief" aria-label="Task instructions">
              <header><h2>{current.task.title}</h2>
                {done.has(current.task.id) && <Check size={18} aria-label="Solved" />}
              </header>
              <p>{current.task.instruction}</p>
              {sampleInput !== undefined && <CodeBlock language="Sample input" code={sampleInput} />}
              {sample && <>
                <CodeBlock language="Expected output" code={typeof sample.expected === 'string' ? sample.expected : JSON.stringify(sample.expected)} />
                <p className="python-check-tip">{sampleInput === undefined ? 'Print only the result shown above.' : 'Read the sample with input(), then print only the result. Check also runs two new inputs.'}</p>
              </>}
              {current.code !== current.starter && <button type="button" className="python-reset" onClick={() => { clearRun(); changeCode(current.starter) }}><RotateCcw size={14} aria-hidden="true" /> Reset starter</button>}
            </aside>}
          </div>
          <section className="python-terminal" aria-label="Python terminal">
            <header><h2><Terminal size={17} aria-hidden="true" /> Terminal</h2>{output && <CopyButton value={output} label="Copy terminal output" />}</header>
            {!sampleInput && <details className="python-stdin"><summary>Program input</summary><label><span className="sr-only">Program input, one line per input call</span><textarea value={stdin} onChange={event => setStdin(event.target.value)} rows={2} placeholder="One line per input() call" /></label></details>}
            <pre tabIndex={0}>{output || 'Run a file to see its output.'}</pre>
            {plot && <img className="python-plot" src={`data:image/png;base64,${plot}`} alt="Chart generated by the Python program" />}
            {checks && <ul className="python-checks">{checks.map((passed, i) => <li key={i} data-passed={passed}>{i === 0 ? 'Sample' : `Extra input ${i}`} {passed ? 'passed' : 'did not match'}</li>)}</ul>}
          </section>
          <div className="python-status-bar">
            <span role="status">{phase === 'loading' ? 'Loading Python…' : phase === 'running' ? 'Running…' : status || 'Ready'}</span>
            <span>{position}</span><span>Python 3</span>
          </div>
        </div>
      </div>
    </section>
    {handbook && <Suspense fallback={<p role="status">Loading handbook…</p>}>
      <PythonHandbook onClose={() => setHandbook(false)} onExample={(name, code, id) => openFile({ id: `book-${id}`, name, code, starter: code })} />
    </Suspense>}
  </>
}
