import { useLayoutEffect, useRef } from 'react'
import { basicSetup } from 'codemirror'
import { python } from '@codemirror/lang-python'
import { EditorState, Prec } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language'
import { indentWithTab } from '@codemirror/commands'
import { tags } from '@lezer/highlight'

const editorTheme = EditorView.theme({
  '&': { height: '100%', color: '#e7eae2', backgroundColor: '#0f1110', fontSize: '14px' },
  '.cm-content, .cm-gutters': { fontFamily: 'var(--mono)', lineHeight: '1.65' },
  '.cm-content': { padding: '12px 2px 20px', caretColor: '#e7eae2' },
  '.cm-line': { paddingInline: '12px' },
  '.cm-gutters': { backgroundColor: '#131513', borderRight: '1px solid #2b2f28', color: '#7f8880' },
  '.cm-activeLine': { backgroundColor: '#1a1e18' },
  '.cm-activeLineGutter': { backgroundColor: '#23271f', color: '#e7eae2' },
  '&.cm-focused': { outline: '1px solid #a9d1b5', outlineOffset: '-1px' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': { background: '#2f4739' },
}, { dark: true })

const highlight = syntaxHighlighting(HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword], color: '#a9d1b5' },
  { tag: [tags.string, tags.special(tags.string)], color: '#d8b37a' },
  { tag: [tags.number, tags.bool, tags.null], color: '#e3c08f' },
  { tag: [tags.comment], color: '#7f8a80', fontStyle: 'italic' },
  { tag: [tags.function(tags.variableName), tags.definition(tags.name)], color: '#9ec3e6' },
  { tag: [tags.operator, tags.punctuation], color: '#cfd6cc' },
]))

type EditorProps = {
  code: string
  onEdit: (value: string) => void
  onPosition: (value: string) => void
  onRun: () => void
  onCheck: () => void
}

export function PythonEditor(props: EditorProps) {
  const host = useRef<HTMLDivElement>(null)
  const editor = useRef<EditorView | null>(null)
  const current = useRef(props)

  useLayoutEffect(() => { current.current = props })

  useLayoutEffect(() => {
    if (!host.current) return
    editor.current = new EditorView({
      parent: host.current,
      doc: current.current.code,
      extensions: [
        basicSetup, python(), editorTheme, highlight, indentUnit.of('    '), EditorState.tabSize.of(4),
        EditorView.contentAttributes.of({ 'aria-label': 'Python code editor', spellcheck: 'false' }),
        Prec.high(keymap.of([
          { key: 'Mod-Enter', run: () => { current.current.onRun(); return true } },
          { key: 'Mod-Shift-Enter', run: () => { current.current.onCheck(); return true } },
          indentWithTab,
        ])),
        EditorView.updateListener.of(update => {
          if (update.docChanged) current.current.onEdit(update.state.doc.toString())
          if (update.docChanged || update.selectionSet) {
            const head = update.state.selection.main.head
            const line = update.state.doc.lineAt(head)
            current.current.onPosition(`Ln ${line.number}, Col ${head - line.from + 1}`)
          }
        }),
      ],
    })
    return () => { editor.current?.destroy(); editor.current = null }
  }, [])

  useLayoutEffect(() => {
    const view = editor.current
    if (view && view.state.doc.toString() !== props.code) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: props.code } })
    }
  }, [props.code])

  return <div className="python-code-editor" ref={host} />
}
