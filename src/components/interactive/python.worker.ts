import { loadPyodide } from 'pyodide'
import type { PyProxy } from 'pyodide/ffi'

type Run = { code: string; check?: string; indexURL: string }
let python: ReturnType<typeof loadPyodide> | undefined

self.onmessage = async ({ data }: MessageEvent<Run>) => {
  let output = ''
  let truncated = false
  const maxOutput = 20_000
  function append(line: string) {
    const remaining = maxOutput - output.length
    if (line.length + 1 > remaining) truncated = true
    if (remaining > 0) output += `${line}\n`.slice(0, remaining)
  }
  const text = () => output + (truncated ? '\n[Output truncated]' : '')
  let namespace: PyProxy | undefined

  try {
    python ??= loadPyodide({ indexURL: data.indexURL, stdin: () => null })
    const runtime = await python
    self.postMessage({ type: 'ready' })
    runtime.setStdout({ batched: append })
    runtime.setStderr({ batched: append })
    const dictionary = runtime.globals.get('dict')
    try { namespace = dictionary() }
    finally { dictionary.destroy() }
    const result = await runtime.runPythonAsync(data.code, { globals: namespace })
    if (result !== undefined) {
      try { append(String(result)) }
      finally { if (result instanceof runtime.ffi.PyProxy) result.destroy() }
    }
    const passed = data.check ? Boolean(await runtime.runPythonAsync(data.check, { globals: namespace })) : undefined
    self.postMessage({ type: 'result', output: text(), passed })
  } catch (error) {
    self.postMessage({ type: 'failure', output: text(), message: error instanceof Error ? error.message.slice(0, maxOutput) : 'Python could not run the program.' })
  } finally { namespace?.destroy() }
}
