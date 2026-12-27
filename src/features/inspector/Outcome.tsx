import type { ExecutionResult, LanguageDefinition } from '@/core/types'
import { changedCells, Heading } from './parts'
import { describeValue, ValueView } from './ValueView'

/** What one real run gave back and did to the original, in short. */
export function Outcome({ result, language }: { result: ExecutionResult; language: LanguageDefinition }) {
  return (
    <div className="space-y-4">
      {result.status === 'ok' ? (
        <div>
          <Heading level={3} title="Returned" note={describeValue(result.returned, language)} />
          <ValueView value={result.returned} language={language} tone="fresh" />
        </div>
      ) : (
        <div>
          <Heading level={3} title="Error" note={result.error.name} />
          <p className="border-l-2 border-mutate pl-3 font-mono text-sm [overflow-wrap:anywhere]">{result.error.message}</p>
        </div>
      )}
      {result.logs.length > 0 && (
        <div>
          <Heading level={3} title="Logged" note={`${result.logs.length} ${result.logs.length === 1 ? 'line' : 'lines'}`} />
          <p className="font-mono text-sm whitespace-pre-wrap [overflow-wrap:anywhere]">
            {result.logs.slice(0, 20).map((values) => values.map(language.format).join(' ')).join('\n')}
          </p>
        </div>
      )}
      {result.mutated && (
        <div>
          <Heading level={3} title="Original after" note="Changed" noteClass="text-mutate" />
          <ValueView value={result.targetAfter} language={language} tone={changedCells(result)} />
        </div>
      )}
      {result.stateChange && <p className="border-l-2 border-mutate pl-3 text-sm">{result.stateChange}</p>}
    </div>
  )
}
