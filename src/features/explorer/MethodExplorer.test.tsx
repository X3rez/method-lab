// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import { HintProvider } from '@/components/ui/hint'
import { javascript } from '@/languages/javascript'
import { MethodExplorer } from './MethodExplorer'

const methods = javascript.methods.filter(({ typeId }) => typeId === 'array')
const onSelect = vi.fn()

beforeAll(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
  Element.prototype.scrollIntoView = () => {}
  Element.prototype.hasPointerCapture = () => false
})
afterEach(cleanup)

function Harness() {
  const [collapsed, setCollapsed] = useState(false)
  return (
    <HintProvider>
      <MethodExplorer
        typeLabel="Array" methods={methods} selected={methods[0]!} disabled={false} onSelect={onSelect}
        collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)}
      />
    </HintProvider>
  )
}

it('collapses to categories that still reach every method', async () => {
  const user = userEvent.setup()
  render(<Harness />)
  await user.click(screen.getByRole('button', { name: 'Collapse method list' }))
  const toggle = screen.getByRole('button', { name: 'Expand method list' })
  expect(toggle.getAttribute('aria-expanded')).toBe('false')

  const reached: string[] = []
  for (const category of new Set(methods.map((method) => method.category))) {
    await user.click(screen.getByRole('button', { name: category }))
    reached.push(...screen.getAllByRole('menuitem').map((item) => item.querySelector('code')!.textContent))
    await user.keyboard('{Escape}')
  }
  expect(reached).toHaveLength(methods.length)

  await user.click(screen.getByRole('button', { name: 'Filtering' }))
  await user.click(screen.getByRole('menuitem', { name: /^filter/ }))
  expect(onSelect).toHaveBeenCalledWith('array.filter')
  await user.click(toggle)
  expect(screen.queryByRole('button', { name: 'Filtering' })).toBeNull()
})
