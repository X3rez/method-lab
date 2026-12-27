// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { javascript } from '@/languages/javascript'
import { ChallengeView } from './ChallengeView'
import { useProgress } from './useProgress'

const onCompare = vi.fn()

beforeAll(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  vi.stubGlobal('scrollTo', () => {})
  Element.prototype.scrollTo = () => {}
  Element.prototype.scrollIntoView = () => {}
})
beforeEach(() => localStorage.clear())
afterEach(cleanup)

function Harness() {
  const progress = useProgress(javascript)
  const [id, setId] = useState('cart-total')
  return <ChallengeView language={javascript} challengeId={id} progress={progress} onOpen={setId} onOpenTrial={() => {}} onCompare={onCompare} />
}

it('explains a wrong choice with its real result, then accepts the right one', async () => {
  const user = userEvent.setup()
  render(<Harness />)
  await user.click(screen.getByRole('button', { name: 'map()' }))
  expect(screen.getByRole('status').textContent).toContain('Not map()')
  expect(screen.getByRole('region', { name: 'What map() does here' }).textContent).toContain('Returned')
  expect(screen.queryByRole('button', { name: /Next challenge/ })).toBeNull()

  await user.click(screen.getByRole('button', { name: 'reduce()' }))
  expect(screen.getByRole('status').textContent).toContain('That is the one')
  expect(screen.getByText(/1 of 25 solved, 0 on the first try/)).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Compare with map()' }))
  expect(onCompare).toHaveBeenCalledWith('array.map', 'array.reduce')

  await user.click(screen.getByRole('button', { name: /Next challenge/ }))
  const title = screen.getByRole('heading', { level: 1 })
  expect(title.textContent).toBe('Products in stock')
  expect(document.activeElement).toBe(title)
  await user.click(screen.getByRole('button', { name: 'filter()' }))
  expect(screen.getByRole('status').textContent).toContain('Right on the first try')
  expect(screen.getByText(/2 of 25 solved, 1 on the first try/)).toBeTruthy()

  await user.click(screen.getByRole('button', { name: 'Start over' }))
  await user.click(screen.getByRole('button', { name: 'Clear' }))
  expect(screen.getByText(/0 of 25 solved/)).toBeTruthy()
})
