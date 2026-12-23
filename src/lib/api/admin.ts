import type { DashboardData } from '@/features/dashboard/dashboard-data'
import type { DashboardFilters } from '@/features/dashboard/filters'

import { api } from './client'
import type { AccountStatus, Paginated, Pays, Role } from './types'

export interface SaeiRequest {
  id: number
  user_id: number
  email: string
  first_name: string
  last_name: string
  nom_structure_demandee: string
  pays: Pays
  ville: string
  telephone_structure: string
  status: AccountStatus
  date_joined: string
  structure: {
    id: number
    nom: string
    pays: Pays
    est_publiee: boolean
  } | null
  justificatif: string | null
  has_justificatif: boolean
  message: string
}

export interface AdminUser {
  id: number
  email: string
  first_name: string
  last_name: string
  phone: string
  role: Role
  status: AccountStatus
  is_active: boolean
  pays: Pays | null
  date_joined: string
}

export interface SaeiRequestFilters {
  status?: AccountStatus
  pays?: Pays
  search?: string
  page?: number
}

export interface AdminUserFilters {
  role?: Role
  status?: AccountStatus
  pays?: Pays
  search?: string
  page?: number
}

export interface AdminCreatePayload {
  email: string
  password: string
  first_name?: string
  last_name?: string
}

export async function fetchSaeiRequests(
  params: SaeiRequestFilters = {},
): Promise<Paginated<SaeiRequest>> {
  const { data } = await api.get<Paginated<SaeiRequest>>('/admin/saei-requests/', {
    params: cleanParams(params),
  })
  return data
}

export async function approveSaeiRequest(
  id: number,
  structureId?: number,
): Promise<{ message: string; status: AccountStatus }> {
  const { data } = await api.post<{ message: string; status: AccountStatus }>(
    `/admin/saei-requests/${id}/approve/`,
    structureId ? { structure_id: structureId } : {},
  )
  return data
}

export async function rejectSaeiRequest(
  id: number,
  motif: string,
): Promise<{ message: string; status: AccountStatus }> {
  const { data } = await api.post<{ message: string; status: AccountStatus }>(
    `/admin/saei-requests/${id}/reject/`,
    { motif },
  )
  return data
}

export async function fetchAdminUsers(
  params: AdminUserFilters = {},
): Promise<Paginated<AdminUser>> {
  const { data } = await api.get<Paginated<AdminUser>>('/admin/users/', {
    params: cleanParams(params),
  })
  return data
}

export async function setUserActive(
  id: number,
  isActive: boolean,
): Promise<{ message: string; is_active: boolean }> {
  const { data } = await api.patch<{ message: string; is_active: boolean }>(
    `/admin/users/${id}/`,
    { is_active: isActive },
  )
  return data
}

export async function createAdmin(
  payload: AdminCreatePayload,
): Promise<{ message: string; user: AdminUser }> {
  const { data } = await api.post<{ message: string; user: AdminUser }>(
    '/admin/admins/',
    payload,
  )
  return data
}

export async function deleteAdmin(id: number): Promise<void> {
  await api.delete(`/admin/admins/${id}/`)
}

export async function fetchAdminDashboard(filters: DashboardFilters): Promise<DashboardData> {
  const { data } = await api.get<DashboardData>('/admin/dashboard/', {
    params: cleanParams(filters),
  })
  return data
}

/**
 * Ouvre le justificatif d'une demande SAEI dans un nouvel onglet.
 * Le fichier est servi par l'API (jeton requis), d'où le passage par un blob.
 * L'onglet est ouvert avant la requête pour ne pas être bloqué par le navigateur.
 */
export async function openSaeiJustificatif(id: number): Promise<void> {
  const tab = window.open('', '_blank')
  try {
    const response = await api.get<Blob>(`/admin/saei-requests/${id}/justificatif/`, {
      responseType: 'blob',
    })
    const url = URL.createObjectURL(response.data)
    if (tab) tab.location.href = url
    else window.location.assign(url)
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
  } catch (error) {
    tab?.close()
    if (error && typeof error === 'object' && 'response' in error) {
      const data = (error as { response?: { data?: unknown } }).response?.data
      if (data instanceof Blob) {
        try {
          ;(error as { response: { data: unknown } }).response.data = JSON.parse(await data.text())
        } catch {
          // Réponse non JSON : on garde l'erreur telle quelle.
        }
      }
    }
    throw error
  }
}

export async function deleteSaei(
  id: number,
  removeStructure: boolean,
): Promise<{ message: string; structure: 'supprimee' | 'retiree' | 'aucune' }> {
  const { data } = await api.delete<{ message: string; structure: 'supprimee' | 'retiree' | 'aucune' }>(
    `/admin/saei/${id}/`,
    { params: removeStructure ? { structure: 'supprimer' } : {} },
  )
  return data
}

function cleanParams<T extends object>(params: T) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== ''),
  )
}
