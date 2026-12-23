import type { Pays, PhaseKey } from '@/lib/api/types'

export interface DashboardKpi {
  label: string
  value: number | string
  unit?: string
  badge?: string
  description: string
  trend?: string
  trendDirection?: 'up' | 'down'
}

export interface ChartSegment {
  name: string
  value: number
  color?: string
}

export interface DashboardActivity {
  indicateurs: Array<{ label: string; value: string }>
  series: Array<Record<string, string | number>>
  analyse: Array<{ label: string; value: string }>
}

export interface ImpactIndicator {
  key: 'femmes' | 'jeunes' | 'quiz' | 'accompagnes' | 'formation'
  label: string
  value: number
  pct: number
}

export interface CountryOverview {
  code: Pays
  name: string
  structures: number
  saeiActives: number
  entrepreneurs: number
  femmesPct: number
  jeunesPct: number
  quizPct: number
  accompagnesPct: number
  derniereMaj: string | null
}

/** Réponse de `GET /api/admin/dashboard/` (indicateurs calculés sur la base réelle). */
export interface DashboardData {
  updatedAt: string
  periodeLabel: string
  kpis: Record<'structures' | 'demandes' | 'entrepreneurs' | 'completude', DashboardKpi>
  impact: { entrepreneurs: number; nouveaux: number; indicateurs: ImpactIndicator[] }
  phases: Array<{ code: PhaseKey; label: string; value: number; pct: number }>
  profils: Array<{ code: string; label: string; value: number }>
  structuresParPays: Array<ChartSegment & { code: Pays }>
  structuresParTypologie: ChartSegment[]
  stadesCouverts: Array<{ label: string; value: number }>
  couverture: Array<{ ville: string; structures: number }>
  vuePays: CountryOverview[]
  activite: DashboardActivity & { granularite: 'jour' | 'mois' }
  journal: Array<{ date: string; auteur: string; action: string }>
  administrateurs: number
  saeiActives: number
}

export function formatDashboardDate(value: string): string {
  return new Date(value).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
