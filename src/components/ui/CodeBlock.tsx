import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

export function CopyButton({ value, label = 'Copy code' }: { value: string; label?: string }) {
  const [status, setStatus] = useState<{ value: string; copied: boolean }>()
  const active = status?.value === value
  const copied = active && status.copied
  return <span className="code-copy">
    <button type="button" className="icon-button" title={copied ? 'Copied' : label} aria-label={label}
      onClick={async () => {
        try { await navigator.clipboard.writeText(value); setStatus({ value, copied: true }) }
        catch { setStatus({ value, copied: false }) }
      }}>
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
    </button>
    <span role="status" className="sr-only">{active ? copied ? 'Copied to clipboard.' : 'Clipboard is unavailable.' : ''}</span>
  </span>
}

export function CodeBlock({ code, language = 'Code' }: { code: string; language?: string }) {
  return <figure className="code-block">
    <figcaption><span>{language}</span><CopyButton value={code} /></figcaption>
    <pre tabIndex={0}><code>{code}</code></pre>
  </figure>
}
