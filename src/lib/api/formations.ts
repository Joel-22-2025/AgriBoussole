import { api } from './client'
import type { Paginated, Pays, PhaseKey } from './types'

export type FormationStatut = 'BROUILLON' | 'PUBLIEE'

export interface Progression {
  modules_termines: number
  modules_total: number
  pourcentage: number
  termine_le: string | null
}

export type TypeContenu = 'TEXTE' | 'PDF' | 'IMAGE' | 'VIDEO'

export interface ModuleFormation {
  id: number
  ordre: number
  titre: string
  type_contenu: TypeContenu
  /** Vide tant que l'entrepreneur n'est pas inscrit. */
  contenu: string
  video_url: string
  fichier: string | null
  duree_minutes: number | null
  termine: boolean
}

export interface Formation {
  id: number
  saei_nom: string
  saei_pays: Pays
  titre: string
  description: string
  objectifs: string
  phase_cible: PhaseKey | ''
  phase_cible_label: string
  filiere: string
  duree: string
  image: string | null
  statut: FormationStatut
  created_at: string
  updated_at: string
  modules_count: number
  inscrits_count: number
  est_inscrit: boolean
  progression: Progression | null
  /** Renseigné quand une SAEI a attribué la formation à l'entrepreneur connecté. */
  attribution: { saei_nom: string; attribuee_le: string; echeance: string | null } | null
}

export interface FormationDetail extends Formation {
  modules: ModuleFormation[]
}

export interface Inscrit {
  id: number
  entrepreneur_id: number
  nom: string
  email: string
  pays: Pays
  phase: PhaseKey | ''
  created_at: string
  progression: Progression
  attribuee_le: string | null
  echeance: string | null
}

export interface FormationFilters {
  search?: string
  phase?: PhaseKey | ''
  mes?: boolean
  attribuees?: boolean
}

export async function fetchFormations(filters: FormationFilters = {}): Promise<Paginated<Formation>> {
  const { data } = await api.get<Paginated<Formation>>('/engagement/formations/', {
    params: {
      search: filters.search || undefined,
      phase: filters.phase || undefined,
      mes: filters.mes ? '1' : undefined,
      attribuees: filters.attribuees ? '1' : undefined,
      page_size: 50,
    },
  })
  return data
}

export async function fetchFormation(id: number | string): Promise<FormationDetail> {
  const { data } = await api.get<FormationDetail>(`/engagement/formations/${id}/`)
  return data
}

/** Création ou mise à jour : `FormData` si une image est jointe, objet sinon. */
export async function createFormation(payload: FormData | Record<string, unknown>): Promise<Formation> {
  const { data } = await api.post<Formation>('/engagement/formations/', payload)
  return data
}

export async function updateFormation(
  id: number,
  payload: FormData | Record<string, unknown>,
): Promise<FormationDetail> {
  const { data } = await api.patch<FormationDetail>(`/engagement/formations/${id}/`, payload)
  return data
}

export async function deleteFormation(id: number): Promise<void> {
  await api.delete(`/engagement/formations/${id}/`)
}

export async function createModule(
  formationId: number,
  payload: FormData | Record<string, unknown>,
): Promise<ModuleFormation> {
  const { data } = await api.post<ModuleFormation>(
    `/engagement/formations/${formationId}/modules/`,
    payload,
  )
  return data
}

export async function updateModule(
  id: number,
  payload: FormData | Record<string, unknown>,
): Promise<ModuleFormation> {
  const { data } = await api.patch<ModuleFormation>(`/engagement/modules/${id}/`, payload)
  return data
}

export async function deleteModule(id: number): Promise<void> {
  await api.delete(`/engagement/modules/${id}/`)
}

export async function fetchInscrits(formationId: number): Promise<Inscrit[]> {
  const { data } = await api.get<Inscrit[]>(`/engagement/formations/${formationId}/inscrits/`)
  return data
}

export async function enroll(formationId: number): Promise<void> {
  await api.post(`/engagement/formations/${formationId}/inscription/`)
}

export async function unenroll(formationId: number): Promise<void> {
  await api.delete(`/engagement/formations/${formationId}/inscription/`)
}

export async function setModuleDone(moduleId: number, done: boolean): Promise<Progression> {
  const { data } = done
    ? await api.post<{ progression: Progression }>(`/engagement/modules/${moduleId}/terminer/`)
    : await api.delete<{ progression: Progression }>(`/engagement/modules/${moduleId}/terminer/`)
  return data.progression
}

export async function attribuerFormation(
  formationId: number,
  payload: { entrepreneur_ids: number[]; echeance?: string | null; message?: string },
): Promise<{ attribues: number[] }> {
  const { data } = await api.post<{ attribues: number[] }>(
    `/engagement/formations/${formationId}/attribuer/`,
    payload,
  )
  return data
}
