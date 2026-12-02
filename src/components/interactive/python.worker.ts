import { loadPyodide, version } from 'pyodide'
import type { PyCallable, PyProxy } from 'pyodide/ffi'
import { matchesOutput } from './python-output'
import type { PythonRun, PythonReply } from './python-output'

const maxOutput = 20_000

self.onmessage = async ({ data }: MessageEvent<PythonRun>) => {
  const send = (reply: PythonReply) => self.postMessage(reply)
  let output = ''
  let stdout = ''
  let truncated = false
  let trialIndex = 0
  let parse: PyCallable | undefined

  function append(line: string, fromStdout = false) {
    const remaining = maxOutput - output.length
    const chunk = (line + '\n').slice(0, Math.max(0, remaining))
    if (chunk.length <= line.length) truncated = true
    output += chunk
    if (fromStdout) stdout += chunk
  }

  const display = () => output + (truncated ? '\n[Output truncated]' : '')

  try {
    if (self.origin !== 'null') throw new Error('The isolated Python worker could not start.')
    const runtime = await loadPyodide({ indexURL: data.indexURL, packageBaseUrl: `https://cdn.jsdelivr.net/pyodide/v${version}/full/` })
    await runtime.loadPackagesFromImports(data.code, { messageCallback: () => {}, errorCallback: line => append(line) })
    send({ type: 'ready' })
    if (data.trials) parse = runtime.runPython(`import ast
import json
def _read_python_value(text):
    try:
        return json.dumps(ast.literal_eval(text), allow_nan=False)
    except (ValueError, SyntaxError, TypeError, OverflowError, RecursionError):
        return None
_read_python_value`) as PyCallable

    const trials = data.trials ?? [undefined]
    const results: boolean[] = []
    let sampleOutput = ''
    let image: string | undefined
    for (const trial of trials) {
      output = ''
      stdout = ''
      truncated = false
      const lines = trial?.input !== undefined ? [JSON.stringify(trial.input)] : data.stdin === '' ? [] : data.stdin.split(/\r?\n/)
      let cursor = 0
      runtime.setStdin({ stdin: () => lines[cursor++] ?? null })
      runtime.setStdout({ batched: line => append(line, true) })
      runtime.setStderr({ batched: line => append(line) })
      const namespace = runtime.runPython('{"__name__": "__main__"}') as PyProxy
      try {
        const result = await runtime.runPythonAsync(data.code, { globals: namespace })
        if (trial) {
          results.push(!truncated && matchesOutput(stdout, trial.expected, value => {
            const decoded = parse?.(value)
            return typeof decoded === 'string' ? JSON.parse(decoded) : undefined
          }))
        } else if (result !== undefined) {
          try { append(String(result)) }
          finally { if (result instanceof runtime.ffi.PyProxy) result.destroy() }
        }
        if (trial && result instanceof runtime.ffi.PyProxy) result.destroy()
        if (trialIndex === 0) {
          const plot = namespace.get('plot_png')
          if (typeof plot === 'string' && plot.length < 700_000 && /^iVBOR[A-Za-z0-9+/]+={0,2}$/.test(plot)) image = plot
          if (plot instanceof runtime.ffi.PyProxy) plot.destroy()
          sampleOutput = display()
        }
      } finally {
        namespace.destroy()
      }
      trialIndex++
    }
    send({ type: 'result', output: sampleOutput, checks: data.trials ? results : undefined, image })
  } catch (error) {
    send({ type: 'failure', output: display(), trial: data.trials ? trialIndex + 1 : undefined,
      message: error instanceof Error ? error.message.slice(0, maxOutput) : 'Python could not run the program.' })
  } finally {
    parse?.destroy()
  }
}
