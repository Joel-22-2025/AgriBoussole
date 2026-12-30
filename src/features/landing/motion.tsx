import {
  useEffect,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react'

import { cn } from '@/lib/utils'

import { useInViewOnce, useReducedMotion } from './motion-hooks'

interface RevealProps extends HTMLAttributes<HTMLDivElement> {
  /** Rang dans une séquence : décale légèrement l'apparition (70 ms par pas). */
  step?: number
  children: ReactNode
}

/**
 * Révèle son contenu au défilement (opacité + translation de 14 px).
 * Le contenu n'est masqué qu'une fois le composant monté : sans JavaScript,
 * sans IntersectionObserver ou avec « réduire les animations », il reste visible.
 */
export function Reveal({ step = 0, className, style, children, ...rest }: RevealProps) {
  const reduced = useReducedMotion()
  const { ref, inView } = useInViewOnce<HTMLDivElement>()
  // Sans IntersectionObserver ou avec « réduire les animations », rien n’est masqué.
  const armed = !reduced && typeof IntersectionObserver !== 'undefined'

  const state = !armed ? undefined : inView ? 'shown' : 'pending'

  return (
    <div
      ref={ref}
      data-reveal={state}
      className={className}
      style={{ ...style, '--step': step } as CSSProperties}
      {...rest}
    >
      {children}
    </div>
  )
}

/** Compteur qui défile jusqu'à sa valeur quand il devient visible. */
export function CountUp({
  value,
  durationMs = 900,
  className,
}: {
  value: number
  durationMs?: number
  className?: string
}) {
  const reduced = useReducedMotion()
  const { ref, inView } = useInViewOnce<HTMLSpanElement>()
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView || reduced) return
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(value * eased))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, reduced, value, durationMs])

  return (
    <span ref={ref} className={cn('tabular', className)}>
      <span aria-hidden="true">{(reduced ? value : display).toLocaleString('fr-FR')}</span>
      <span className="sr-only">{value.toLocaleString('fr-FR')}</span>
    </span>
  )
}
