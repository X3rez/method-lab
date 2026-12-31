import type { ParseError, ParseListResult, ParseResult } from '@/core/types'
import { getLocale, t } from '@/i18n'
import { detectType } from './detect'

/**
 * Reads JavaScript literals without ever executing them. Anything that is not a
 * plain value (calls, variables, operators) is rejected with an explanation.
 */

const MAX_LENGTH = 20_000
const MAX_DEPTH = 32

const KEYWORDS = new Map<string, unknown>([
  ['true', true], ['false', false], ['null', null],
  ['undefined', undefined], ['NaN', NaN], ['Infinity', Infinity],
])

/** Spellings people bring from other languages. */
const LOOKALIKES: Record<string, string> = {
  True: 'true', False: 'false', TRUE: 'true', FALSE: 'false',
  None: 'null', nil: 'null', NULL: 'null', Null: 'null',
}

const ESCAPES: Record<string, string> = {
  n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', '0': '\0',
}

class LiteralError extends Error {
  readonly detail: ParseError
  constructor(detail: ParseError) {
    super(detail.message)
    this.detail = detail
  }
}

class Reader {
  position = 0
  private readonly source: string

  constructor(source: string) {
    this.source = source
  }

  get done() {
    return this.position >= this.source.length
  }

  get current() {
    return this.source[this.position] ?? ''
  }

  fail(message: string, options: Partial<ParseError> = {}): never {
    const from = Math.min(options.from ?? this.position, this.source.length)
    throw new LiteralError({
      reason: 'syntax', message, ...options, from, to: Math.max(options.to ?? from + 1, from),
    })
  }

  skipSpace() {
    while (/\s/.test(this.current)) this.position += 1
  }

  private match(pattern: RegExp): string {
    pattern.lastIndex = this.position
    const found = pattern.exec(this.source)?.[0] ?? ''
    this.position += found.length
    return found
  }

  value(depth: number): unknown {
    this.skipSpace()
    if (depth > MAX_DEPTH) this.fail(t('Nesting is limited to {count} levels', { count: MAX_DEPTH }), { reason: 'unsupported' })
    const char = this.current
    if (char === '[') return this.array(depth)
    if (char === '{') return this.object(depth)
    if (char === '"' || char === "'" || char === '`') return this.string()
    if (/[\d.+-]/.test(char)) return this.number()
    if (/[\p{L}_$]/u.test(char)) return this.word()
    if (this.done) this.fail(t('A value is missing here'))
    if (char === '(') this.fail(t('Parentheses are not part of a plain value'), { hint: t('Enter only the value itself.') })
    return this.fail(t('"{char}" cannot start a value', { char }), {
      hint: t('Start with a quote, a number, [ or {.'),
    })
  }

  private word(): unknown {
    const from = this.position
    const word = this.match(/[\p{L}\p{N}_$]+/uy)
    if (KEYWORDS.has(word)) return KEYWORDS.get(word)
    const replaceWith = (text: string) => this.source.slice(0, from) + text + this.source.slice(from + word.length)

    const lookalike = LOOKALIKES[word]
    if (lookalike) {
      this.fail(t('JavaScript writes this as {word}', { word: lookalike }), {
        from, to: this.position, fix: { label: t('Use {word}', { word: lookalike }), source: replaceWith(lookalike) },
      })
    }
    if (['function', 'new', 'const', 'let', 'var', 'class', 'async'].includes(word)) {
      this.fail(t('Enter a value, not a statement'), {
        reason: 'unsupported', from, to: this.position,
        hint: t('MethodLab writes the surrounding code for you.'),
      })
    }
    return this.fail(t('Text needs quotes: "{word}"', { word }), {
      from, to: this.position,
      hint: t('Without quotes, JavaScript looks for a variable with that name.'),
      fix: { label: t('Wrap {word} in quotes', { word }), source: replaceWith(JSON.stringify(word)) },
    })
  }

  private number(): number {
    const from = this.position
    const sign = this.match(/[+-]/y)
    this.skipSpace()
    let result: number
    if (this.match(/Infinity/y)) {
      result = Infinity
    } else {
      const text =
        this.match(/0[xX][\da-fA-F]+(?:_[\da-fA-F]+)*|0[bB][01]+(?:_[01]+)*|0[oO][0-7]+(?:_[0-7]+)*/y) ||
        this.match(/(?:\d+(?:_\d+)*(?:\.(?:\d+(?:_\d+)*)?)?|\.\d+(?:_\d+)*)(?:[eE][+-]?\d+)?/y)
      if (!text) this.fail(t('This is not a complete number'), { from, to: this.position + 1 })
      if (/^0\d/.test(text)) {
        this.fail(t('Numbers cannot start with an extra zero'), { from, to: this.position })
      }
      result = Number(text.replaceAll('_', ''))
    }
    if (this.current === 'n') {
      this.fail(t('BigInt values are not supported yet'), { reason: 'unsupported', from, to: this.position + 1 })
    }
    if (/[\p{L}\p{N}_$]/u.test(this.current)) {
      this.fail(t('A number is followed directly by text'), {
        from, to: this.position + 1, hint: t('If this is text, wrap it in quotes.'),
      })
    }
    return sign === '-' ? -result : result
  }

  private string(): string {
    const from = this.position
    const quote = this.current
    this.position += 1
    let text = ''
    for (;;) {
      if (this.done || (quote !== '`' && /[\n\r]/.test(this.current))) {
        const at = this.position
        this.fail(t('This text is missing its closing {quote}', { quote }), {
          from, to: at,
          ...(this.done && {
            fix: { label: t('Close the quote'), source: this.source + quote },
          }),
        })
      }
      const char = this.current
      if (char === quote) {
        this.position += 1
        return text
      }
      if (quote === '`' && char === '$' && this.source[this.position + 1] === '{') {
        this.fail(t('Template expressions are not supported'), {
          reason: 'unsupported', to: this.position + 2, hint: t('Write the finished text instead.'),
        })
      }
      this.position += 1
      text += char === '\\' ? this.escape() : char
    }
  }

  private escape(): string {
    const from = this.position - 1
    const char = this.current
    this.position += 1
    if (char === '\n') return ''
    if (char === 'x' || char === 'u') {
      const digits = char === 'x' ? this.match(/[\da-fA-F]{2}/y) : this.match(/[\da-fA-F]{4}|\{[\da-fA-F]{1,6}\}/y)
      const code = parseInt(digits.replace(/[{}]/g, ''), 16)
      if (!digits || code > 0x10ffff) this.fail(t('This escape sequence is incomplete'), { from, to: this.position })
      return digits.startsWith('{') ? String.fromCodePoint(code) : String.fromCharCode(code)
    }
    return ESCAPES[char] ?? char
  }

  private array(depth: number): unknown[] {
    const from = this.position
    this.position += 1
    const items: unknown[] = []
    for (;;) {
      this.skipSpace()
      if (this.current === ']') {
        this.position += 1
        return items
      }
      if (this.done) this.unclosed(']', from)
      if (this.current === ',') {
        this.fail(t('There is an empty slot in this array'), { hint: t('Remove the extra comma, or write undefined.') })
      }
      if (this.source.startsWith('...', this.position)) {
        this.fail(t('Spread is not supported here'), { reason: 'unsupported', to: this.position + 3 })
      }
      items.push(this.value(depth + 1))
      this.separator(']', from)
    }
  }

  private object(depth: number): Record<string, unknown> {
    const from = this.position
    this.position += 1
    const result: Record<string, unknown> = {}
    for (;;) {
      this.skipSpace()
      if (this.current === '}') {
        this.position += 1
        return result
      }
      if (this.done) this.unclosed('}', from)
      const key = this.key()
      this.skipSpace()
      if (this.current !== ':') {
        this.fail(t('The property "{key}" needs a value', { key }), { hint: t('Write a colon and then the value, like name: "Ada".') })
      }
      this.position += 1
      // defineProperty keeps a "__proto__" key as ordinary data.
      Object.defineProperty(result, key, {
        value: this.value(depth + 1), configurable: true, enumerable: true, writable: true,
      })
      this.separator('}', from)
    }
  }

  private key(): string {
    const char = this.current
    if (char === '"' || char === "'") return this.string()
    if (/\d/.test(char)) return String(this.number())
    const name = this.match(/[\p{L}_$][\p{L}\p{N}_$]*/uy)
    if (!name) {
      this.fail(t('A property name is expected here'), {
        hint: char === '[' || char === '.' ? t('Computed names and spread are not supported.') : t('Use a name like age or "age".'),
      })
    }
    return name
  }

  private unclosed(close: ']' | '}', from: number): never {
    const message = close === ']' ? t('This array is missing its closing ]') : t('This object is missing its closing }')
    this.fail(message, { from, to: from + 1 })
  }

  private separator(close: ']' | '}', from: number) {
    this.skipSpace()
    if (this.current === ',') {
      this.position += 1
      return
    }
    if (this.current === close) return
    if (this.done) this.unclosed(close, from)
    this.fail(t('A comma is missing before this'), { hint: t('Separate values with commas.') })
  }
}

function toError(error: unknown): ParseError {
  if (error instanceof LiteralError) return error.detail
  throw error
}

function checkSource(source: string): ParseError | null {
  if (source.trim() === '') {
    return { reason: 'empty', message: t('Write a value to see its methods'), from: 0, to: 0 }
  }
  if (source.length > MAX_LENGTH) {
    return {
      reason: 'unsupported', from: 0, to: 0,
      message: t('Values are limited to {count} characters', { count: MAX_LENGTH.toLocaleString(getLocale()) }),
    }
  }
  return null
}

/** Unquoted text such as `Hello World`, as opposed to a broken array or object. */
function looksLikePlainText(source: string) {
  return /\p{L}/u.test(source) && !/^\s*["'`[{]/.test(source) && !/[()[\]{}=;]/.test(source)
}

export function parse(source: string): ParseResult {
  const problem = checkSource(source)
  if (problem) return { ok: false, error: problem }

  const reader = new Reader(source)
  try {
    const value = reader.value(0)
    reader.skipSpace()
    const end = reader.position
    if (reader.current === ';') {
      reader.position += 1
      reader.skipSpace()
    }
    if (!reader.done) {
      const isCall = reader.current === '.'
      reader.fail(isCall ? t('Enter only the value, without a method call') : t('There is something after the value'), {
        reason: isCall ? 'unsupported' : 'syntax', from: end, to: source.length,
        hint: isCall ? t('Pick the method from the list below.') : t('Enter one value at a time. Operators are not evaluated.'),
        fix: { label: t('Keep only the value'), source: source.slice(0, end).trimEnd() },
      })
    }
    const typeId = detectType(value)
    if (!typeId) {
      return {
        ok: false,
        error: {
          reason: 'unsupported', from: 0, to: source.length, message: t('undefined means "no value", so there is nothing to explore'),
          hint: t('Try null to see how JavaScript treats an empty value.'),
        },
      }
    }
    return { ok: true, value, typeId }
  } catch (caught) {
    const error = toError(caught)
    const text = source.trim()
    if (error.reason === 'syntax' && looksLikePlainText(source) && !LOOKALIKES[text]) {
      return {
        ok: false,
        error: {
          reason: 'syntax', from: 0, to: source.length, message: t('Text needs quotes around it'),
          hint: t('Without quotes, JavaScript reads this as code.'),
          fix: { label: t('Wrap in quotes'), source: JSON.stringify(text) },
        },
      }
    }
    return { ok: false, error }
  }
}

/** Reads one or more comma-separated values, used for method arguments. */
export function parseList(source: string): ParseListResult {
  const problem = checkSource(source)
  if (problem) return { ok: false, error: problem }
  const reader = new Reader(source)
  try {
    const values = [reader.value(0)]
    for (reader.skipSpace(); !reader.done; reader.skipSpace()) {
      if (reader.current !== ',') reader.fail(t('Separate values with commas'))
      reader.position += 1
      values.push(reader.value(0))
    }
    return { ok: true, values }
  } catch (caught) {
    return { ok: false, error: toError(caught) }
  }
}
