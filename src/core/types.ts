/**
 * Shared contracts. Nothing in `core/` knows about React or about any specific
 * programming language: a language plugs in by providing a `LanguageDefinition`.
 */

// ── Callback expressions ─────────────────────────────────────────────────────

/** What a callback parameter stands for. The language decides how to name it. */
export type Role = 'element' | 'index' | 'accumulator' | 'left' | 'right'

export type BinaryOperator =
  | '+' | '-' | '*' | '/' | '%'
  | '===' | '!==' | '>' | '>=' | '<' | '<='

/** The only methods a callback body may call. */
export type ExpressionCall = 'toUpperCase' | 'startsWith' | 'includes' | 'localeCompare'

/** A callback body as data, so one source drives both the code and the run. */
export type Expression =
  | { kind: 'literal'; value: unknown }
  | { kind: 'param'; role: Role }
  | { kind: 'member'; object: Expression; key: string }
  | { kind: 'binary'; operator: BinaryOperator; left: Expression; right: Expression }
  | { kind: 'call'; object: Expression; method: ExpressionCall; args: Expression[] }
  | { kind: 'array'; items: Expression[] }
  /** Writes to the console. The engine records what was logged. */
  | { kind: 'log'; args: Expression[] }

// ── Parsing ──────────────────────────────────────────────────────────────────

export interface ParseError {
  /** `empty` is a neutral state, not a mistake. */
  reason: 'empty' | 'syntax' | 'unsupported'
  message: string
  hint?: string
  from: number
  to: number
  /** A one-click correction. */
  fix?: { label: string; source: string }
}

export type ParseResult =
  | { ok: true; value: unknown; typeId: string }
  | { ok: false; error: ParseError }

export type ParseListResult =
  | { ok: true; values: unknown[] }
  | { ok: false; error: ParseError }

// ── Methods ──────────────────────────────────────────────────────────────────

/** Defaults may depend on the value the user typed. */
export type Derived<T> = T | ((target: unknown) => T)

export type LiteralKind = 'number' | 'string' | 'object' | 'primitive' | 'any'

/** An editable part of a callback preset. */
export type SlotDefinition =
  | { id: string; label: string; kind: 'choice'; options: Derived<string[]>; initial: Derived<string>; optionLabels?: Record<string, string> }
  | { id: string; label: string; kind: 'literal'; accepts: LiteralKind; initial: Derived<string> }

export interface CallbackPreset {
  id: string
  label: string
  roles: Role[]
  slots: SlotDefinition[]
  /** Whether the preset makes sense for this input. Defaults to always. */
  suits?: (target: unknown) => boolean
  /** Values other parameters should start with when this preset is chosen. */
  companions?: Record<string, string>
  build: (slots: Record<string, unknown>) => Expression
}

interface ParamBase {
  id: string
  description: string
  /** Human-readable type, e.g. "number". */
  type: string
  optional?: boolean
  /** For optional parameters: whether it starts switched on. */
  startsEnabled?: boolean
}

export interface LiteralParam extends ParamBase {
  kind: 'literal'
  accepts: LiteralKind
  /** Accepts several comma-separated values. */
  rest?: boolean
  /** Largest number the playground accepts, to keep results small enough to show. */
  max?: number
  initial: Derived<string>
}

export interface CallbackParam extends ParamBase {
  kind: 'callback'
  presets: CallbackPreset[]
}

export type ParamDefinition = LiteralParam | CallbackParam

export interface CodeExample {
  caption: string
  code: string
  /** Lines logged by `code`. Verified by the test suite. */
  output: string[]
}

export interface MethodContent {
  what: string
  problem: string
  useWhen: string[]
  avoidWhen: string[]
  returns: string
  mutation: string
  example: CodeExample
  alternatives: { methodId: string; note: string }[]
  /** A surprise worth knowing about. */
  gotcha?: string
}

export type VisualizerKind = 'transform' | 'select' | 'search' | 'accumulate'

/** For methods whose input differs from the type they are listed under. */
export interface InputRequirement {
  typeId: string
  check: (value: unknown) => boolean
  message: string
  /** Offers the current value converted to fitting input. */
  suggestion: { label: string; source: (value: unknown) => string }
}

export interface MethodDefinition {
  id: string
  typeId: string
  name: string
  kind: 'instance' | 'static' | 'property'
  /** Static methods only, e.g. "Object". */
  owner?: string
  category: string
  /** Its name in another locale. */
  categoryLabel?: string
  syntax: string
  /** Whether it can change the value it is called on. */
  mutates: boolean
  /** What a method that keeps the original gives back. Defaults to a new value. */
  outcome?: 'new' | 'element' | 'nothing'
  requires?: InputRequirement
  /** Which step-by-step view explains the callback calls. */
  visualizer?: VisualizerKind
  params: ParamDefinition[]
  /** Extra words that should find this method in search. */
  keywords: string
  content: MethodContent
}

export interface DataTypeDefinition {
  id: string
  label: string
  /** Short code mark shown next to the label. */
  glyph: string
  examples: { label: string; source: string }[]
  defaultMethodId?: string
  /** Explains a type that has no methods. */
  noMethods?: { title: string; body: string[]; example: CodeExample }
}

// ── Operations ───────────────────────────────────────────────────────────────

export interface CallbackValue {
  kind: 'callback'
  roles: Role[]
  body: Expression
}

export type ResolvedArgument = { kind: 'literal'; value: unknown } | CallbackValue

/** Everything needed to print or run a call. */
export interface Operation {
  method: MethodDefinition
  target: unknown
  args: ResolvedArgument[]
}

export interface TraceStep {
  /** Position in the array being walked, when the method reports one. */
  index: number | null
  args: Partial<Record<Role, unknown>>
  returned: unknown
}

export interface FriendlyError {
  name: string
  message: string
  explanation?: string
}

interface ResultBase {
  original: unknown
  targetAfter: unknown
  /** Whether this run changed the original, measured rather than assumed. */
  mutated: boolean
  /** A change that leaves the contents alone, e.g. freezing an object. */
  stateChange: string | null
  /** Everything the callback logged, one entry per console.log call. */
  logs: unknown[][]
  /** One entry per real callback call, in order. */
  trace: TraceStep[]
}

export type ExecutionResult =
  | (ResultBase & { status: 'ok'; returned: unknown; returnedIsTarget: boolean })
  | (ResultBase & { status: 'error'; error: FriendlyError })

// ── Comparisons and challenges ───────────────────────────────────────────────

/** Arguments by parameter: source text, `false` to leave one out, or a callback preset. */
export type ArgumentChoices = Record<string, string | false | { preset: string; slots?: Record<string, string> }>

/** Two methods that are easy to confuse, with a value that shows the difference. */
export interface ComparisonDefinition {
  methodIds: [string, string]
  source: string
  difference: string
  args?: [ArgumentChoices, ArgumentChoices]
}

export interface ChallengeOption {
  /** Why it does not fit. The app shows what it really returns next to this. */
  note: string
  args?: ArgumentChoices
}

export interface ChallengeDefinition {
  id: string
  title: string
  prompt: string
  source: string
  /** What must come out. Leaving out `original` means the original must stay the same. */
  wants: { returned?: string; original?: string }
  answerId: string
  args?: ArgumentChoices
  why: string
  /** The other choices, by method id. */
  others: Record<string, ChallengeOption>
}

/** One value and several methods to run on it, shown on the home page. */
export interface DemoDefinition {
  source: string
  runs: { methodId: string; args?: ArgumentChoices }[]
}

// ── Languages ────────────────────────────────────────────────────────────────

export interface LanguageDefinition {
  id: string
  label: string
  /** Two or three letters for narrow places, such as JS. */
  shortLabel: string
  status: 'available'
  types: DataTypeDefinition[]
  methods: MethodDefinition[]
  comparisons: ComparisonDefinition[]
  challenges: ChallengeDefinition[]
  demo: DemoDefinition
  parse: (source: string) => ParseResult
  parseList: (source: string) => ParseListResult
  format: (value: unknown) => string
  generate: (operation: Operation) => string
  /** One callback call: its body as written, and with the real values filled in. */
  describeStep: (operation: Operation, step: TraceStep) => { source: string; filled: string }
  invoke: (method: MethodDefinition, target: unknown, args: unknown[]) => unknown
  /** Whether this browser provides the method. */
  supports: (method: MethodDefinition) => boolean
  /** Describes state that is not visible in the contents, e.g. "frozen". */
  inspect: (value: unknown) => string | null
  explainError: (error: unknown, operation: Operation) => FriendlyError
}

export interface UpcomingLanguage {
  id: string
  label: string
  status: 'coming-soon'
}
