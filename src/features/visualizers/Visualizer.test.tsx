// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createState, reduce } from '@/features/playground/state'
import { javascript } from '@/languages/javascript'
import { Visualizer } from './Visualizer'

class NoObserver {
  observe() {}
  disconnect() {}
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('IntersectionObserver', NoObserver)
  vi.stubGlobal('ResizeObserver', NoObserver)
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

function open(methodId: string, source = '[10, 20, 30, 40]') {
  const state = reduce(createState({ language: javascript, source }), { type: 'open', target: methodId })
  render(<Visualizer run={state.run!} language={javascript} stale={false} />)
}
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

it('steps forward and back', () => {
  open('array.filter')
  expect(screen.getByRole('button', { name: 'Previous step' })).toHaveProperty('disabled', true)
  click('Next step')
  expect(screen.getByText('The test gives false, so 10 is left out.')).toBeTruthy()
  click('Next step')
  click('Previous step')
  expect(screen.getByText('Step 1 of 4')).toBeTruthy()
})

it('plays to the end, then offers a replay', () => {
  open('array.find')
  click('Play')
  act(() => { vi.advanceTimersByTime(500) })
  expect(screen.getByText('Step 1 of 3')).toBeTruthy()
  click('Pause')
  act(() => { vi.advanceTimersByTime(5000) })
  expect(screen.getByText('Step 1 of 3')).toBeTruthy()
  click('Play')
  for (let i = 0; i < 3; i += 1) act(() => { vi.advanceTimersByTime(1600) })
  expect(screen.getByText(/1 element was never checked/)).toBeTruthy()
  click('Replay')
  expect(screen.getByText('Step 0 of 3')).toBeTruthy()
})

it('jumps with the slider', () => {
  open('array.reduce')
  fireEvent.change(screen.getByRole('slider'), { target: { value: '4' } })
  expect(screen.getByText('Finished. reduce() returns 100.')).toBeTruthy()
})

it('explains an empty array without controls', () => {
  open('array.every', '[]')
  expect(screen.getByText(/the callback never runs/)).toBeTruthy()
  expect(screen.queryByRole('slider')).toBeNull()
})

it('shows nothing for methods without a view', () => {
  open('array.slice')
  expect(screen.queryByText('Step by step')).toBeNull()
})
