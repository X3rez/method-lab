import { syntaxHighlighting } from '@codemirror/language'
import { EditorView } from '@codemirror/view'
import { highlighter } from './highlight'

export const editorTheme = [
  EditorView.theme(
    {
      '&': { backgroundColor: 'transparent', color: 'var(--color-ink)', fontSize: 'var(--editor-size, 0.875rem)' },
      '&.cm-focused': { outline: 'none' },
      '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.5rem' },
      '.cm-content': { padding: '0', caretColor: 'var(--color-mark)' },
      '.cm-line': { padding: '0' },
      '.cm-cursor': { borderLeftColor: 'var(--color-mark)', borderLeftWidth: '2px' },
      '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground': {
        backgroundColor: 'color-mix(in srgb, var(--color-accent) var(--selection), transparent)',
      },
      '&.cm-focused .cm-matchingBracket': { backgroundColor: 'var(--color-hover)', color: 'inherit' },
      '.cm-problem': { textDecoration: 'underline wavy var(--color-mutate)', textUnderlineOffset: '4px' },
    },
    { dark: true },
  ),
  syntaxHighlighting(highlighter),
]
