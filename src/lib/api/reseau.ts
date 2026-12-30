import { api } from './client'
import type { Paginated, Pays, PhaseKey, Role } from './types'

export interface Personne {
  id: number
  nom: string
  role: Role
  pays: Pays | ''
  photo: string | null
  ville: string
  filiere: string
  phase: PhaseKey | null
}

export type RelationStatut = 'AUCUNE' | 'ENVOYEE' | 'RECUE' | 'CONTACT'

export interface PersonneAnnuaire extends Personne {
  relation: { statut: RelationStatut; invitation_id: number | null }
}

export interface Invitation {
  id: number
  type: 'CONTACT' | 'GROUPE'
  statut: 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE'
  message: string
  emetteur: Personne
  destinataire: Personne
  groupe: { id: number; nom: string } | null
  created_at: string
  repondu_le: string | null
  discussion_id?: number | null
}

export interface MessageDiscussion {
  id: number
  sender_id: number
  sender_nom: string
  est_moi: boolean
  content: string
  created_at: string
}

export interface Discussion {
  id: number
  type: 'DIRECTE' | 'GROUPE'
  titre: string
  nom: string
  description: string
  est_ouvert: boolean
  est_admin: boolean
  est_membre: boolean
  membres_count: number
  interlocuteur: Personne | null
  membres: Personne[]
  dernier_message: MessageDiscussion | null
  non_lus: number
  updated_at: string
  created_at: string
}

export interface EntrepreneurDashboard {
  formations_attribuees: number
  formations_attribuees_terminees: number
  formations_suivies: number
  formations_terminees: number
  invitations_recues: number
  contacts: number
  groupes: number
  messages_non_lus: number
  phase: PhaseKey | null
  score_phase: number | null
}

const BASE = '/engagement/reseau'

export async function fetchAnnuaire(params: { search?: string; pays?: string; page?: number } = {}) {
  const { data } = await api.get<Paginated<PersonneAnnuaire>>(`${BASE}/annuaire/`, {
    params: { search: params.search || undefined, pays: params.pays || undefined, page: params.page },
  })
  return data
}

export async function fetchInvitations() {
  const { data } = await api.get<Invitation[]>(`${BASE}/invitations/`)
  return data
}

export async function sendInvitation(payload: {
  destinataire_id: number
  type?: 'CONTACT' | 'GROUPE'
  groupe_id?: number
  message?: string
}) {
  const { data } = await api.post<Invitation>(`${BASE}/invitations/`, payload)
  return data
}

export async function answerInvitation(id: number, accepter: boolean) {
  const { data } = await api.post<Invitation>(`${BASE}/invitations/${id}/`, { accepter })
  return data
}

export async function cancelInvitation(id: number) {
  await api.delete(`${BASE}/invitations/${id}/`)
}

export async function fetchDiscussions(type?: 'DIRECTE' | 'GROUPE') {
  const { data } = await api.get<Discussion[]>(`${BASE}/discussions/`, { params: { type } })
  return data
}

export async function openDirectDiscussion(userId: number, message?: string) {
  const { data } = await api.post<Discussion>(`${BASE}/discussions/directe/`, { user_id: userId, message })
  return data
}

export async function fetchDiscussionMessages(id: number, after?: number) {
  const { data } = await api.get<MessageDiscussion[]>(`${BASE}/discussions/${id}/messages/`, {
    params: { after },
  })
  return data
}

export async function sendDiscussionMessage(id: number, content: string) {
  const { data } = await api.post<MessageDiscussion>(`${BASE}/discussions/${id}/messages/`, { content })
  return data
}

export async function fetchOpenGroups(search?: string) {
  const { data } = await api.get<Discussion[]>(`${BASE}/groupes/`, { params: { search: search || undefined } })
  return data
}

export async function createGroup(payload: { nom: string; description?: string; est_ouvert: boolean; inviter_ids?: number[] }) {
  const { data } = await api.post<Discussion>(`${BASE}/groupes/`, payload)
  return data
}

export async function joinGroup(id: number) {
  const { data } = await api.post<Discussion>(`${BASE}/groupes/${id}/adhesion/`)
  return data
}

export async function leaveGroup(id: number) {
  await api.delete(`${BASE}/groupes/${id}/adhesion/`)
}

export async function fetchEntrepreneurDashboard() {
  const { data } = await api.get<EntrepreneurDashboard>('/engagement/entrepreneur/dashboard/')
  return data
}
