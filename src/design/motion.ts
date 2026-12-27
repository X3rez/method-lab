import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

gsap.registerPlugin(useGSAP)
gsap.defaults({ ease: 'power2.out', overwrite: 'auto' })

export const duration = { fast: 0.14, base: 0.2, slow: 0.28 }

export function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/** Fades elements in with a short rise. Does nothing when motion is reduced. */
export function enter(targets: gsap.TweenTarget, options: { y?: number; stagger?: number; time?: number } = {}) {
  if (prefersReducedMotion()) return
  gsap.fromTo(
    targets,
    { opacity: 0, y: options.y ?? 4 },
    {
      opacity: 1, y: 0, duration: options.time ?? duration.base, clearProps: 'opacity,transform',
      stagger: options.stagger ? { each: options.stagger, amount: undefined } : 0,
    },
  )
}

export { gsap, useGSAP }
