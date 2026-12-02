import { useLayoutEffect, useRef } from 'react'
import { basicSetup } from 'codemirror'
import { python } from '@codemirror/lang-python'
import { EditorState, Prec } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language'
import { indentWithTab } from '@codemirror/commands'
import { tags } from '@lezer/highlight'

const editorTheme = EditorView.theme({
  '&': { height: '100%', color: '#e5efe9', backgroundColor: '#140f1b', fontSize: '14px' },
  '.cm-content, .cm-gutters': { fontFamily: 'var(--mono)', lineHeight: '1.65' },
  '.cm-content': { padding: '12px 2px 20px', caretColor: '#e5efe9' },
  '.cm-line': { paddingInline: '12px' },
  '.cm-gutters': { backgroundColor: '#191321', borderRight: '1px solid #322840', color: '#a898b4' },
  '.cm-activeLine': { backgroundColor: '#2d2338' },
  '.cm-activeLineGutter': { backgroundColor: '#322840', color: '#fff' },
  '&.cm-focused': { outline: '1px solid #a7c39d', outlineOffset: '-1px' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': { background: '#4a3d61' },
}, { dark: true })

const highlight = syntaxHighlighting(HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword], color: '#d4a8ff' },
  { tag: [tags.string, tags.special(tags.string)], color: '#b6dfa2' },
  { tag: [tags.number, tags.bool, tags.null], color: '#f2c188' },
  { tag: [tags.comment], color: '#a898b4', fontStyle: 'italic' },
  { tag: [tags.function(tags.variableName), tags.definition(tags.name)], color: '#9adbe9' },
  { tag: [tags.operator, tags.punctuation], color: '#ddd1ee' },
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
