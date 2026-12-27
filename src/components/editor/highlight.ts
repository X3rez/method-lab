import { tagHighlighter, tags } from '@lezer/highlight'

/** Names the parts of the code. The editor and the read-only blocks share it; colors are in index.css. */
export const highlighter = tagHighlighter([
  { tag: [tags.keyword, tags.operatorKeyword], class: 'syntax-keyword' },
  { tag: [tags.string, tags.special(tags.string)], class: 'syntax-string' },
  { tag: [tags.number, tags.bool, tags.null, tags.atom], class: 'syntax-value' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], class: 'syntax-call' },
  { tag: [tags.variableName, tags.propertyName, tags.definition(tags.variableName)], class: 'syntax-name' },
  { tag: [tags.punctuation, tags.operator, tags.bracket], class: 'syntax-mark' },
  { tag: tags.comment, class: 'syntax-comment' },
])
