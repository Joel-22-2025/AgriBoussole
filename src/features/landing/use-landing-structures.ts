import { fetchStructures } from '@/lib/api/structures'
import type { Paginated, Pays, Structure } from '@/lib/api/types'
import { useAsync } from '@/lib/use-async'

export const LANDING_COUNTRIES: Pays[] = ['BJ', 'SN', 'CI']

export type StructuresByCountry = Record<Pays, Paginated<Structure>>

/**
 * Première page de l'annuaire pour chaque pays, chargée une seule fois :
 * elle fournit à la fois les compteurs réels et les structures mises en avant,
 * si bien que changer de pays dans les onglets est instantané.
 */
export function useLandingStructures() {
  return useAsync<StructuresByCountry>(async () => {
    const pages = await Promise.all(LANDING_COUNTRIES.map((pays) => fetchStructures({ pays })))
    return Object.fromEntries(LANDING_COUNTRIES.map((pays, index) => [pays, pages[index]])) as StructuresByCountry
  }, [])
}

export function totalStructures(data: StructuresByCountry | null): number | null {
  if (!data) return null
  return LANDING_COUNTRIES.reduce((sum, pays) => sum + data[pays].count, 0)
}
