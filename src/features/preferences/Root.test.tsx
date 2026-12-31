// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { setMessages } from '@/i18n'
import { loadLocale } from '@/i18n/activate'
import { Root } from './Root'

beforeEach(() => {
  localStorage.clear()
  history.replaceState(null, '', '/')
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
})

afterEach(async () => {
  cleanup()
  vi.unstubAllGlobals()
  ;(await loadLocale('en'))()
  setMessages('en', {})
})

it('switches the whole page to Spanish and back, and remembers it', async () => {
  render(<Root initial="en" />)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('See what a method really does')

  fireEvent.click(screen.getByRole('button', { name: 'ES, Español' }))
  await screen.findByText('Mira lo que un método hace de verdad')
  expect(document.documentElement.lang).toBe('es')
  await waitFor(() => expect(localStorage.getItem('methodlab:v1:locale')).toBe('"es"'))

  fireEvent.click(screen.getByRole('button', { name: 'EN, English' }))
  await screen.findByText('See what a method really does')
  expect(document.documentElement.lang).toBe('en')
})

it('switches the theme and remembers it', async () => {
  render(<Root initial="en" />)
  expect(document.documentElement.dataset.theme).toBe('dark')
  fireEvent.click(screen.getByRole('button', { name: 'Use the light theme' }))
  expect(document.documentElement.dataset.theme).toBe('light')
  await waitFor(() => expect(localStorage.getItem('methodlab:v1:theme')).toBe('"light"'))
  expect(screen.getByRole('button', { name: 'Use the dark theme' })).toBeTruthy()
})
