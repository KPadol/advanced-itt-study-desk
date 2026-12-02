import { Children, isValidElement, useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { BookOpen, CodeXml, Download, X } from 'lucide-react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { CodeBlock } from '../ui/CodeBlock'
import handbook from '../../data/python-handbook.md?raw'

const sections = handbook.split(/(?=^## )/m).slice(1).map((body, index) => ({
  id: `topic-${index + 1}`,
  title: body.split('\n', 1)[0].replace(/^## /, ''),
  body,
}))

export function PythonHandbook({ onClose, onExample }: { onClose: () => void; onExample: (name: string, code: string, id: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(sections[0]?.id)
  const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const matches = sections.filter(section => terms.every(term => section.body.toLowerCase().includes(term)))
  const section = matches.find(item => item.id === selected) ?? matches[0]

  useLayoutEffect(() => { dialog.current?.showModal() }, [])

  function downloadMarkdown() {
    const link = document.createElement('a')
    const url = URL.createObjectURL(new Blob([handbook], { type: 'text/markdown;charset=utf-8' }))
    link.href = url
    link.download = 'python-handbook.md'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <dialog ref={dialog} className="python-handbook" aria-labelledby={title} onClose={onClose}
    onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
    <div className="handbook-body">
      <header className="handbook-header"><h2 id={title}><BookOpen size={23} aria-hidden="true" /> Python handbook</h2>
        <div className="entry-actions">
          <button className="icon-button" type="button" aria-label="Download Markdown handbook" title="Download Markdown handbook" onClick={downloadMarkdown}><Download size={19} aria-hidden="true" /></button>
          <button className="icon-button" type="button" aria-label="Close handbook" onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button>
        </div>
      </header>
      <div className="handbook-layout">
        <nav className="handbook-nav" aria-label="Handbook topics">
          <input type="search" aria-label="Search handbook" placeholder="Find a topic…" value={search} onChange={event => setSearch(event.target.value)} />
          <div>{matches.map(item => <button type="button" aria-current={item.id === section?.id ? 'page' : undefined} key={item.id} onClick={() => setSelected(item.id)}>{item.title}</button>)}</div>
        </nav>
        <article className="handbook-entry" key={section?.id}>
          {section ? <Markdown remarkPlugins={[remarkGfm]} skipHtml components={{
            h2: ({ children }) => <h3>{children}</h3>,
            h3: ({ children }) => <h4>{children}</h4>,
            pre: ({ children, node }) => {
              const block = Children.toArray(children).find(child => isValidElement<{ className?: string; children?: ReactNode }>(child))
              if (!isValidElement<{ className?: string; children?: ReactNode }>(block)) return <pre>{children}</pre>
              const code = String(block.props.children ?? '').replace(/\n$/, '')
              const language = block.props.className?.match(/language-([^ ]+)/)?.[1]
              const isPython = language === 'python' || language === 'py'
              const id = `${section.id}-${node?.position?.start.line ?? 1}`
              return <>
                <CodeBlock code={code} language={isPython ? 'Python' : language === 'text' ? 'Output' : language ?? 'Code'} />
                {isPython && <button className="button secondary" type="button" onClick={() => {
                  onExample(`${id}.py`, code, id)
                  dialog.current?.close()
                }}><CodeXml size={16} aria-hidden="true" /> Open example in editor</button>}
              </>
            },
          }}>{section.body}</Markdown> : <p>No topics match that search.</p>}
        </article>
      </div>
    </div>
  </dialog>
}
