import type { Candidature, Offre } from '@/lib/api/types'

export interface StatusStyle {
  label: string
  /** Couleur du point / de la série (variable CSS de la charte). */
  color: string
}

/** Libellés lisibles des statuts de candidature (le backend renvoie des codes). */
export const CANDIDATURE_STATUS: Record<Candidature['statut'], StatusStyle> = {
  ENVOYEE: { label: 'À traiter', color: 'var(--warning)' },
  EN_COURS: { label: 'En étude', color: 'var(--chart-1)' },
  ACCEPTEE: { label: 'Acceptée', color: 'var(--chart-4)' },
  REFUSEE: { label: 'Refusée', color: 'var(--danger)' },
}

export const OFFRE_STATUS: Record<Offre['statut'], StatusStyle> = {
  BROUILLON: { label: 'Brouillon', color: 'var(--text-muted)' },
  PUBLIEE: { label: 'Publiée', color: 'var(--chart-1)' },
  CLOTUREE: { label: 'Clôturée', color: 'var(--chart-5)' },
}

const WEEK = 7 * 24 * 3600 * 1000

/** Début (lundi 00:00) de la semaine contenant `date`. */
function startOfWeek(date: Date): Date {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  copy.setDate(copy.getDate() - ((copy.getDay() + 6) % 7))
  return copy
}

/** Regroupe des dates par semaine sur les `weeks` dernières semaines (la plus récente en dernier). */
export function weeklySeries(dates: string[], weeks = 8): Array<{ name: string; value: number }> {
  const current = startOfWeek(new Date()).getTime()
  const buckets = Array.from({ length: weeks }, (_, index) => {
    const start = current - (weeks - 1 - index) * WEEK
    return {
      start,
      name: new Date(start).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
      value: 0,
    }
  })
  for (const value of dates) {
    const time = startOfWeek(new Date(value)).getTime()
    const bucket = buckets.find((item) => item.start === time)
    if (bucket) bucket.value += 1
  }
  return buckets.map(({ name, value }) => ({ name, value }))
}

/** Date relative courte (« il y a 3 j »). */
export function timeAgo(value: string): string {
  const diff = Date.now() - new Date(value).getTime()
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return 'à l’instant'
  if (minutes < 60) return `il y a ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `il y a ${hours} h`
  const days = Math.round(hours / 24)
  if (days < 30) return `il y a ${days} j`
  return new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
}

/** Style commun des infobulles Recharts, aligné sur la charte. */
export const chartTooltipStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border)',
  borderRadius: 10,
  boxShadow: 'var(--shadow-charter-card)',
  fontSize: 12,
  color: 'var(--text-body)',
}
