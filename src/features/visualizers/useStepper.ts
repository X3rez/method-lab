import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '@/design/motion'

export type Speed = 0.5 | 1 | 2

export const isSpeed = (value: unknown): value is Speed => value === 0.5 || value === 1 || value === 2

/** Time one step stays on screen at normal speed, in seconds. */
const STEP_TIME = 1.5

/** Moves through `total` steps. Position 0 is the state before the first one. */
export function useStepper(total: number, speed: Speed) {
  const [position, setPosition] = useState(0)
  const [playing, setPlaying] = useState(false)
  const watched = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      setPosition(position + 1)
      if (position + 1 >= total) setPlaying(false)
    }, (position === 0 ? 400 : STEP_TIME * 1000) / speed)
    return () => clearTimeout(timer)
  }, [playing, position, total, speed])

  // Plays once by itself, but only when someone can see it and motion is welcome.
  useEffect(() => {
    if (total === 0 || prefersReducedMotion()) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      observer.disconnect()
      setPosition((current) => {
        if (current === 0) setPlaying(true)
        return current
      })
    }, { threshold: 1, rootMargin: '0px 0px -20% 0px' })
    observer.observe(watched.current!)
    return () => observer.disconnect()
  }, [total])

  const goTo = (next: number) => {
    setPlaying(false)
    setPosition(Math.min(Math.max(next, 0), total))
  }
  const toggle = () => {
    if (!playing && position >= total) setPosition(0)
    setPlaying(!playing)
  }
  return { watched, position, playing, goTo, toggle }
}
