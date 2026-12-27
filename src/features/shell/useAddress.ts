import { useEffect, useRef } from 'react'

export function readAddress(): string {
  try {
    return decodeURIComponent(location.hash.slice(1))
  } catch {
    return ''
  }
}

/** Keeps the URL and page title on what is open, so links and the back button work. */
export function useAddress(address: string, title: string, onOpen: (address: string) => void) {
  const isFirst = useRef(true)
  const latest = useRef({ onOpen, address })

  useEffect(() => {
    latest.current = { onOpen, address }
  })

  useEffect(() => {
    document.title = `${title} · MethodLab`
    if (readAddress() !== address) {
      // The first visit corrects the address; later changes add a step to go back to.
      history[isFirst.current ? 'replaceState' : 'pushState'](null, '', `#${address}`)
    }
    isFirst.current = false
  }, [address, title])

  useEffect(() => {
    const onHashChange = () => {
      const target = readAddress()
      if (target !== latest.current.address) latest.current.onOpen(target)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])
}
