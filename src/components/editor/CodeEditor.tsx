import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { javascript } from '@codemirror/lang-javascript'
import { bracketMatching } from '@codemirror/language'
import { Compartment, EditorState, Prec, StateEffect, StateField } from '@codemirror/state'
import { Decoration, drawSelection, EditorView, keymap, placeholder } from '@codemirror/view'
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { editorTheme } from './theme'

export interface CodeEditorHandle {
  focus: () => void
}

interface Range { from: number; to: number }

const setProblem = StateEffect.define<Range | null>()
const problemField = StateField.define({
  create: () => Decoration.none,
  update(marks, transaction) {
    let next = marks.map(transaction.changes)
    for (const effect of transaction.effects) {
      if (!effect.is(setProblem)) continue
      const length = transaction.state.doc.length
      const range = effect.value
      const to = Math.min(range?.to ?? 0, length)
      const from = Math.min(range?.from ?? 0, to)
      next = range && from < to ? Decoration.set([Decoration.mark({ class: 'cm-problem' }).range(from, to)]) : Decoration.none
    }
    return next
  },
  provide: (field) => EditorView.decorations.from(field),
})

interface CodeEditorProps {
  value: string
  onChange: (value: string) => void
  label: string
  describedBy: string
  problem: Range | null
  invalid: boolean
  ref?: Ref<CodeEditorHandle>
}

export function CodeEditor({ value, onChange, label, describedBy, problem, invalid, ref }: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const attributes = useRef(new Compartment())
  const latest = useRef({ value, onChange })

  useEffect(() => {
    latest.current = { value, onChange }
  })

  useEffect(() => {
    const editor = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: latest.current.value,
        extensions: [
          // Ctrl/Cmd+Enter belongs to Run, which listens on the window.
          Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => true }])),
          history(), drawSelection(), bracketMatching(), EditorView.lineWrapping,
          keymap.of([...defaultKeymap, ...historyKeymap]),
          javascript(), editorTheme, problemField,
          placeholder('[1, 2, 3]'),
          attributes.current.of([]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) latest.current.onChange(update.state.doc.toString())
          }),
        ],
      }),
    })
    view.current = editor
    return () => {
      editor.destroy()
      view.current = null
    }
  }, [])

  // Examples and fixes replace the text from outside the editor.
  useEffect(() => {
    const editor = view.current
    if (!editor || editor.state.doc.toString() === value) return
    editor.dispatch({
      changes: { from: 0, to: editor.state.doc.length, insert: value },
      selection: { anchor: value.length },
    })
  }, [value])

  const from = problem?.from
  const to = problem?.to
  useEffect(() => {
    view.current?.dispatch({
      effects: setProblem.of(from === undefined || to === undefined ? null : { from, to }),
    })
  }, [from, to, value])

  useEffect(() => {
    view.current?.dispatch({
      effects: attributes.current.reconfigure(
        EditorView.contentAttributes.of({
          'aria-label': label, 'aria-describedby': describedBy, 'aria-invalid': String(invalid),
        }),
      ),
    })
  }, [label, describedBy, invalid])

  useImperativeHandle(ref, () => ({ focus: () => view.current?.focus() }), [])

  return <div ref={host} />
}
