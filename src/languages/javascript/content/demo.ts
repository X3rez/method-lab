import type { ArgumentChoices, DemoDefinition } from '@/core/types'

const test = (operator: string, amount: string): ArgumentChoices =>
  ({ callback: { preset: 'compare-number', slots: { operator, amount } } })

/** The home page. No two numbers are equal, so every result can be traced back to its element. */
export const demo: DemoDefinition = {
  source: '[12, 20, 5, 8]',
  runs: [
    { methodId: 'array.sort', args: { compare: { preset: 'numeric' } } },
    { methodId: 'array.map', args: { callback: { preset: 'arithmetic', slots: { operator: '*', amount: '2' } } } },
    { methodId: 'array.filter', args: test('>', '7') },
    { methodId: 'array.find', args: test('<', '10') },
    { methodId: 'array.some', args: test('>', '15') },
    { methodId: 'array.reduce', args: { callback: { preset: 'combine-numbers' } } },
  ],
}
