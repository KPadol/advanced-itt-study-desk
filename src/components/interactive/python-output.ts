import type { PythonTrial, PythonValue } from '../../data/python-tasks'

export type PythonRun = { code: string; stdin: string; trials?: PythonTrial[]; indexURL: string }
export type PythonReply =
  | { type: 'ready' }
  | { type: 'result'; output: string; image?: string; checks?: boolean[] }
  | { type: 'failure'; output: string; message: string; trial?: number }

function equal(actual: unknown, expected: PythonValue): boolean {
  if (typeof expected === 'number') {
    return typeof actual === 'number' && Number.isFinite(actual)
      && Math.abs(actual - expected) <= Math.max(1e-9, Math.abs(expected) * 1e-12)
  }
  if (Array.isArray(expected)) {
    return Array.isArray(actual) && actual.length === expected.length && expected.every((value, i) => equal(actual[i], value))
  }
  if (expected !== null && typeof expected === 'object') {
    if (actual === null || typeof actual !== 'object' || Array.isArray(actual)) return false
    const record = actual as Record<string, unknown>
    const keys = Object.keys(expected)
    return Object.keys(record).length === keys.length && keys.every(key => Object.hasOwn(record, key) && equal(record[key], expected[key]))
  }
  return actual === expected
}

export function matchesOutput(stdout: string, expected: PythonValue, decodeLiteral: (value: string) => unknown) {
  const text = stdout.trim()
  if (!text) return false
  if (typeof expected === 'string' && text === expected) return true
  if (typeof expected === 'number') {
    const numericText = text.replace(/^[₹]\s*/, '')
    if (/^[+-]?(?:\d+|\d{1,3}(?:,\d{2,3})*,\d{3})(?:\.\d*)?$/.test(numericText)) {
      return equal(Number(numericText.replaceAll(',', '')), expected)
    }
  }
  try { return equal(JSON.parse(text), expected) }
  catch { return equal(decodeLiteral(text), expected) }
}
