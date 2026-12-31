// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { javascript } from '@/languages/javascript'
import { HomeView } from './HomeView'
import { runDemo } from './MethodDemo'

afterEach(cleanup)

const noProgress = { solved: {}, total: 0, firstTry: 0, record: vi.fn(), reset: vi.fn(), nextId: () => 'undo' }

it('links every result to the elements it came from', () => {
  const shown = runDemo(javascript).map(({ trial, trace }) => [
    trial.method.name, trace.output, trace.links.map(({ from, to }) => `${from}-${to}`).join(' '), trace.notes.map((note) => note ?? '').join('|'),
  ])
  expect(shown).toEqual([
    ['sort', [5, 8, 12, 20], '2-0 3-1 0-2 1-3', '|||'],
    ['map', [24, 40, 10, 16], '0-0 1-1 2-2 3-3', '|||'],
    ['filter', [12, 20, 8], '0-0 1-1 3-2', '||left out|'],
    ['find', [5], '2-0', 'no match|no match||not checked'],
    ['some', [true], '1-0', 'no match||not checked|not checked'],
    ['reduce', [45], '0-0 1-0 2-0 3-0', '|||'],
  ])
})

it('runs the chosen method and opens that same run', async () => {
  const onOpenTrial = vi.fn()
  render(<HomeView language={javascript} progress={noProgress} unfinished={null} onOpenView={vi.fn()} onOpenTrial={onOpenTrial} />)
  expect(screen.getByText('The original array changed.')).toBeTruthy()
  await userEvent.click(within(screen.getByRole('group', { name: 'Method to run' })).getByRole('button', { name: 'filter()' }))
  expect(screen.getByText('The original array stayed the same.')).toBeTruthy()
  expect(screen.getByText('left out')).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Try it with your own values' }))
  expect(onOpenTrial.mock.calls[0]![0].code).toContain('.filter(')
})

it('offers to continue only after an earlier visit', () => {
  const props = { language: javascript, progress: { ...noProgress, total: 3 }, onOpenView: vi.fn(), onOpenTrial: vi.fn() }
  const { rerender } = render(<HomeView {...props} unfinished={null} />)
  expect(screen.getByRole('button', { name: 'Open the playground' })).toBeTruthy()
  rerender(<HomeView {...props} unfinished={javascript.methods.find(({ id }) => id === 'array.slice')!} />)
  expect(screen.getByRole('button', { name: 'Continue with slice()' })).toBeTruthy()
  expect(screen.getByText('3 of 25 solved')).toBeTruthy()
})
