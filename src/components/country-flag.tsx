import type { Pays } from '@/lib/api/types'
import { cn } from '@/lib/utils'

/** Pays couverts, plus la France et le Royaume-Uni pour le français et l'anglais. */
export type FlagCode = Pays | 'FR' | 'GB'

/** Drapeaux simplifiés : couleurs officielles, dessinées en SVG (aucune image distante). */
export function CountryFlag({ pays, className }: { pays: FlagCode; className?: string }) {
  const common = cn('h-3.5 w-5 shrink-0 rounded-[3px] ring-1 ring-black/10', className)
  if (pays === 'BJ') {
    return (
      <svg viewBox="0 0 3 2" className={common} aria-hidden="true">
        <rect width="3" height="2" fill="#E8112D" />
        <rect width="3" height="1" fill="#FCD116" />
        <rect width="1.2" height="2" fill="#008751" />
      </svg>
    )
  }
  if (pays === 'FR') {
    return (
      <svg viewBox="0 0 3 2" className={common} aria-hidden="true">
        <rect width="1" height="2" fill="#002395" />
        <rect x="1" width="1" height="2" fill="#FFFFFF" />
        <rect x="2" width="1" height="2" fill="#ED2939" />
      </svg>
    )
  }
  if (pays === 'GB') {
    return (
      <svg viewBox="0 0 60 40" className={common} aria-hidden="true">
        {/* Le cadre du SVG suffit à rogner les diagonales : pas de clipPath (identifiants en double). */}
        <path d="M0 0h60v40H0z" fill="#012169" />
        <path d="M0 0l60 40M60 0L0 40" stroke="#FFFFFF" strokeWidth="8" />
        <path d="M0 0l60 40M60 0L0 40" stroke="#C8102E" strokeWidth="3" />
        <path d="M30 0v40M0 20h60" stroke="#FFFFFF" strokeWidth="12" />
        <path d="M30 0v40M0 20h60" stroke="#C8102E" strokeWidth="7" />
      </svg>
    )
  }
  if (pays === 'SN') {
    return (
      <svg viewBox="0 0 3 2" className={common} aria-hidden="true">
        <rect width="1" height="2" fill="#00853F" />
        <rect x="1" width="1" height="2" fill="#FDEF42" />
        <rect x="2" width="1" height="2" fill="#E31B23" />
        <path d="M1.5 0.62l.09.27h.28l-.23.17.09.27-.23-.17-.23.17.09-.27-.23-.17h.28z" fill="#00853F" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 3 2" className={common} aria-hidden="true">
      <rect width="1" height="2" fill="#F77F00" />
      <rect x="1" width="1" height="2" fill="#FFFFFF" />
      <rect x="2" width="1" height="2" fill="#009E60" />
    </svg>
  )
}
