import vm from 'node:vm'
import { printValue } from '../codegen/value'

let logs: string[] = []
const context = vm.createContext({ console: { log: (...values: unknown[]) => logs.push(values.map((value) => printValue(value)).join(' ')) } })

/** Test-only: runs source in an isolated Node context and returns what it logged. */
export function runForReal(code: string): string[] {
  logs = []
  // The block gives each program its own scope, so the context can be reused.
  vm.runInContext(`{\n${code}\n}`, context, { timeout: 1000 })
  return logs
}
