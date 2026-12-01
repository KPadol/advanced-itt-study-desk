import { loadPyodide, version } from 'pyodide'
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
    python ??= loadPyodide({ indexURL: data.indexURL, packageBaseUrl: `https://cdn.jsdelivr.net/pyodide/v${version}/full/`, stdin: () => null })
    const runtime = await python
    await runtime.loadPackagesFromImports(data.code, { messageCallback: () => {}, errorCallback: append })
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
    const plot = runtime.runPython('globals().get("plot_png")', { globals: namespace })
    const image = typeof plot === 'string' && plot.length < 700_000 && /^iVBOR[A-Za-z0-9+/]+={0,2}$/.test(plot) ? plot : undefined
    if (plot instanceof runtime.ffi.PyProxy) plot.destroy()
    self.postMessage({ type: 'result', output: text(), passed, image })
  } catch (error) {
    self.postMessage({ type: 'failure', output: text(), message: error instanceof Error ? error.message.slice(0, maxOutput) : 'Python could not run the program.' })
  } finally { namespace?.destroy() }
}
