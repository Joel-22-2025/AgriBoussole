import {
  CheckIcon,
  ClockIcon,
  GlobeIcon,
  LockIcon,
  MailIcon,
  MessageSquareIcon,
  PlusIcon,
  SearchIcon,
  UserPlusIcon,
  UsersRoundIcon,
  XIcon,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { PageHeader } from '@/features/dashboard/components/page-header'
import { EmptyState, InitialAvatar } from '@/features/dashboard/components/saei-widgets'
import { timeAgo } from '@/features/dashboard/saei-status'
import { useAuth } from '@/features/auth/use-auth'
import { DiscussionPanel } from '@/features/reseau/discussion-panel'
import { getApiError } from '@/lib/api/errors'
import {
  answerInvitation,
  cancelInvitation,
  createGroup,
  fetchAnnuaire,
  fetchDiscussions,
  fetchInvitations,
  fetchOpenGroups,
  joinGroup,
  openDirectDiscussion,
  sendInvitation,
  type Discussion,
  type Invitation,
  type PersonneAnnuaire,
} from '@/lib/api/reseau'
import { PAYS_LABELS, PHASE_LABELS, type Pays } from '@/lib/api/types'
import { useAsync } from '@/lib/use-async'
import { cn, mediaUrl } from '@/lib/utils'

type Onglet = 'discussions' | 'entrepreneurs' | 'invitations' | 'groupes'

function useDebounced(value: string, delay = 350) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value.trim()), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export function ReseauPage() {
  const [params, setParams] = useSearchParams()
  const onglet = (params.get('onglet') as Onglet) || 'discussions'
  const discussionId = Number(params.get('d')) || null
  const [refreshKey, setRefreshKey] = useState(0)
  const me = useAuth().state.user?.id ?? null
  const invitations = useAsync(fetchInvitations, [refreshKey])
  const recues = (invitations.data ?? []).filter((item) => item.statut === 'EN_ATTENTE' && item.destinataire.id === me)

  function go(next: Partial<{ onglet: Onglet; d: number | null }>) {
    const search = new URLSearchParams(params)
    if (next.onglet) search.set('onglet', next.onglet)
    if (next.d !== undefined) {
      if (next.d) search.set('d', String(next.d))
      else search.delete('d')
    }
    setParams(search, { replace: !next.onglet })
  }

  function openDiscussion(id: number) {
    setRefreshKey((key) => key + 1)
    go({ onglet: 'discussions', d: id })
  }

  return (
    <div className="content-container">
      <PageHeader
        eyebrow="Mon réseau"
        title="Réseau des entrepreneurs"
        description="Rencontrez d’autres entrepreneurs, échangez en privé une fois l’invitation acceptée et animez des groupes d’entraide."
      />

      <Tabs value={onglet} onValueChange={(value) => go({ onglet: value as Onglet })}>
        <TabsList className="h-auto flex-wrap">
          <TabsTrigger value="discussions">
            <MessageSquareIcon className="size-4" aria-hidden="true" />
            Discussions
          </TabsTrigger>
          <TabsTrigger value="entrepreneurs">
            <SearchIcon className="size-4" aria-hidden="true" />
            Entrepreneurs
          </TabsTrigger>
          <TabsTrigger value="invitations">
            <MailIcon className="size-4" aria-hidden="true" />
            Invitations
            {recues.length > 0 && (
              <span className="tabular rounded-pill bg-brand px-1.5 text-[10px] font-semibold text-white">{recues.length}</span>
            )}
          </TabsTrigger>
          <TabsTrigger value="groupes">
            <UsersRoundIcon className="size-4" aria-hidden="true" />
            Groupes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="discussions" className="mt-4">
          <DiscussionPanel
            selectedId={discussionId}
            onSelect={(id) => go({ d: id })}
            refreshKey={refreshKey}
            emptyHint="Invitez un entrepreneur ou rejoignez un groupe pour commencer à échanger."
          />
        </TabsContent>

        <TabsContent value="entrepreneurs" className="mt-4">
          <AnnuaireEntrepreneurs onChanged={() => setRefreshKey((key) => key + 1)} onOpenDiscussion={openDiscussion} />
        </TabsContent>

        <TabsContent value="invitations" className="mt-4">
          <InvitationsList
            me={me}
            invitations={invitations.data}
            onChanged={() => setRefreshKey((key) => key + 1)}
            onOpenDiscussion={openDiscussion}
          />
        </TabsContent>

        <TabsContent value="groupes" className="mt-4">
          <Groupes onOpenDiscussion={openDiscussion} refreshKey={refreshKey} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Annuaire
// ---------------------------------------------------------------------------
function AnnuaireEntrepreneurs({
  onChanged,
  onOpenDiscussion,
}: {
  onChanged: () => void
  onOpenDiscussion: (id: number) => void
}) {
  const [search, setSearch] = useState('')
  const [pays, setPays] = useState<Pays | ''>('')
  const debounced = useDebounced(search)
  const { data, loading, error, setData } = useAsync(() => fetchAnnuaire({ search: debounced, pays }), [debounced, pays])
  const [inviting, setInviting] = useState<PersonneAnnuaire | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState<number | null>(null)

  function patch(id: number, relation: PersonneAnnuaire['relation']) {
    setData((current) =>
      current ? { ...current, results: current.results.map((p) => (p.id === id ? { ...p, relation } : p)) } : current,
    )
  }

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!inviting) return
    setBusy(inviting.id)
    try {
      const invitation = await sendInvitation({ destinataire_id: inviting.id, message: message.trim() })
      const accepted = invitation.statut === 'ACCEPTEE'
      patch(inviting.id, { statut: accepted ? 'CONTACT' : 'ENVOYEE', invitation_id: invitation.id })
      toast.success(accepted ? 'Vous êtes maintenant en relation.' : `Invitation envoyée à ${inviting.nom}.`)
      setInviting(null)
      setMessage('')
      onChanged()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setBusy(null)
    }
  }

  async function respond(person: PersonneAnnuaire, accept: boolean) {
    if (!person.relation.invitation_id) return
    setBusy(person.id)
    try {
      const result = await answerInvitation(person.relation.invitation_id, accept)
      patch(person.id, accept ? { statut: 'CONTACT', invitation_id: result.id } : { statut: 'AUCUNE', invitation_id: null })
      onChanged()
      if (accept && result.discussion_id) onOpenDiscussion(result.discussion_id)
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setBusy(null)
    }
  }

  async function write(person: PersonneAnnuaire) {
    setBusy(person.id)
    try {
      const discussion = await openDirectDiscussion(person.id)
      onOpenDiscussion(discussion.id)
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 rounded-card bg-card p-4 shadow-filter ring-1 ring-border sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Nom, ville ou filière…"
            aria-label="Rechercher un entrepreneur"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrer par pays">
          {(['', 'BJ', 'SN', 'CI'] as const).map((code) => (
            <button
              key={code || 'tous'}
              type="button"
              aria-pressed={pays === code}
              onClick={() => setPays(code)}
              className={cn(
                'rounded-pill border px-3 py-1.5 text-xs font-medium',
                pays === code ? 'border-deep bg-deep text-ink-deep' : 'border-border bg-card text-ink-body hover:bg-row',
              )}
            >
              {code ? PAYS_LABELS[code] : 'Tous les pays'}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mb-4 rounded-field bg-row px-4 py-3 text-sm" role="alert">{error}</p>}

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {loading && !data && Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-40 rounded-card" />)}
        {data?.results.map((person) => (
          <li key={person.id} className="flex min-w-0 flex-col rounded-card bg-card p-4 shadow-card ring-1 ring-border">
            <div className="flex items-center gap-3">
              <InitialAvatar name={person.nom} src={mediaUrl(person.photo)} className="size-12 text-sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink-strong">{person.nom}</p>
                <p className="truncate text-xs text-ink-muted">
                  {[person.ville, person.pays ? PAYS_LABELS[person.pays] : ''].filter(Boolean).join(', ')}
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {person.filiere && <Badge variant="secondary" className="text-[11px]">{person.filiere}</Badge>}
              {person.phase && <Badge variant="outline" className="text-[11px]">{PHASE_LABELS[person.phase]}</Badge>}
            </div>
            <div className="mt-auto flex gap-2 pt-4">
              {person.relation.statut === 'CONTACT' && (
                <Button size="sm" className="flex-1 gap-1.5" disabled={busy === person.id} onClick={() => void write(person)}>
                  <MessageSquareIcon className="size-4" aria-hidden="true" />
                  Discuter
                </Button>
              )}
              {person.relation.statut === 'AUCUNE' && (
                <Button size="sm" variant="outline" className="flex-1 gap-1.5" onClick={() => setInviting(person)}>
                  <UserPlusIcon className="size-4" aria-hidden="true" />
                  Inviter
                </Button>
              )}
              {person.relation.statut === 'ENVOYEE' && (
                <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-field bg-row py-2 text-xs font-medium text-ink-muted">
                  <ClockIcon className="size-3.5" aria-hidden="true" />
                  Invitation envoyée
                </span>
              )}
              {person.relation.statut === 'RECUE' && (
                <>
                  <Button size="sm" className="flex-1 gap-1" disabled={busy === person.id} onClick={() => void respond(person, true)}>
                    <CheckIcon className="size-4" aria-hidden="true" />
                    Accepter
                  </Button>
                  <Button size="sm" variant="outline" disabled={busy === person.id} onClick={() => void respond(person, false)} aria-label="Refuser">
                    <XIcon className="size-4" />
                  </Button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
      {data?.results.length === 0 && (
        <EmptyState icon={SearchIcon} title="Aucun entrepreneur trouvé" description="Essayez une autre recherche ou un autre pays." />
      )}

      <Dialog open={Boolean(inviting)} onOpenChange={(open) => !open && setInviting(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Inviter {inviting?.nom}</DialogTitle>
            <DialogDescription>
              S’il ou elle accepte, vous pourrez discuter en privé. Présentez-vous en quelques mots.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={invite} className="flex flex-col gap-3">
            <Textarea
              value={message}
              maxLength={500}
              rows={3}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ex. Bonjour, je produis aussi du cajou à Parakou, échangeons sur la transformation."
              aria-label="Message d’invitation"
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">Annuler</Button>
              </DialogClose>
              <Button type="submit" disabled={busy !== null} className="gap-1.5">
                <UserPlusIcon className="size-4" aria-hidden="true" />
                Envoyer l’invitation
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

// ---------------------------------------------------------------------------
// Invitations
// ---------------------------------------------------------------------------
function InvitationsList({
  me,
  invitations,
  onChanged,
  onOpenDiscussion,
}: {
  me: number | null
  invitations: Invitation[] | null
  onChanged: () => void
  onOpenDiscussion: (id: number) => void
}) {
  const [busy, setBusy] = useState<number | null>(null)
  const pending = (invitations ?? []).filter((item) => item.statut === 'EN_ATTENTE')
  const received = pending.filter((item) => item.destinataire.id === me)
  const sent = pending.filter((item) => item.emetteur.id === me)

  async function respond(invitation: Invitation, accept: boolean) {
    setBusy(invitation.id)
    try {
      const result = await answerInvitation(invitation.id, accept)
      toast.success(accept ? (invitation.type === 'GROUPE' ? 'Vous avez rejoint le groupe.' : 'Invitation acceptée.') : 'Invitation refusée.')
      onChanged()
      if (accept && result.discussion_id) onOpenDiscussion(result.discussion_id)
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setBusy(null)
    }
  }

  async function cancel(invitation: Invitation) {
    setBusy(invitation.id)
    try {
      await cancelInvitation(invitation.id)
      toast.success('Invitation annulée.')
      onChanged()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setBusy(null)
    }
  }

  if (invitations === null) return <Skeleton className="h-40 rounded-card" />

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section>
        <h2 className="mb-2 text-sm font-semibold text-ink-strong">Reçues ({received.length})</h2>
        {received.length === 0 ? (
          <EmptyState icon={MailIcon} title="Aucune invitation en attente" />
        ) : (
          <ul className="flex flex-col gap-3">
            {received.map((invitation) => (
              <li key={invitation.id} className="rounded-card bg-card p-4 shadow-card ring-1 ring-border">
                <div className="flex items-center gap-3">
                  <InitialAvatar name={invitation.emetteur.nom} src={mediaUrl(invitation.emetteur.photo)} className="size-10" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-ink-body">
                      <span className="font-medium text-ink-strong">{invitation.emetteur.nom}</span>{' '}
                      {invitation.type === 'GROUPE' ? (
                        <>vous invite à rejoindre le groupe <span className="font-medium text-ink-strong">« {invitation.groupe?.nom} »</span></>
                      ) : (
                        'souhaite entrer en relation avec vous'
                      )}
                    </p>
                    <p className="text-[11px] text-ink-muted">{timeAgo(invitation.created_at)}</p>
                  </div>
                </div>
                {invitation.message && (
                  <p className="mt-3 rounded-field bg-row px-3 py-2 text-sm text-ink-body">« {invitation.message} »</p>
                )}
                <div className="mt-3 flex gap-2">
                  <Button size="sm" className="gap-1" disabled={busy === invitation.id} onClick={() => void respond(invitation, true)}>
                    <CheckIcon className="size-4" aria-hidden="true" />
                    Accepter
                  </Button>
                  <Button size="sm" variant="outline" disabled={busy === invitation.id} onClick={() => void respond(invitation, false)}>
                    Refuser
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="mb-2 text-sm font-semibold text-ink-strong">Envoyées ({sent.length})</h2>
        {sent.length === 0 ? (
          <EmptyState icon={UserPlusIcon} title="Aucune invitation en attente de réponse" />
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-card bg-card shadow-card ring-1 ring-border">
            {sent.map((invitation) => (
              <li key={invitation.id} className="flex items-center gap-3 px-4 py-3">
                <InitialAvatar name={invitation.destinataire.nom} src={mediaUrl(invitation.destinataire.photo)} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-strong">{invitation.destinataire.nom}</p>
                  <p className="truncate text-xs text-ink-muted">
                    {invitation.type === 'GROUPE' ? `Groupe « ${invitation.groupe?.nom} »` : 'Mise en relation'} · {timeAgo(invitation.created_at)}
                  </p>
                </div>
                <Button size="sm" variant="ghost" disabled={busy === invitation.id} onClick={() => void cancel(invitation)}>
                  Annuler
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Groupes
// ---------------------------------------------------------------------------
function Groupes({ onOpenDiscussion, refreshKey }: { onOpenDiscussion: (id: number) => void; refreshKey: number }) {
  const [search, setSearch] = useState('')
  const debounced = useDebounced(search)
  const mine = useAsync(() => fetchDiscussions('GROUPE'), [refreshKey])
  const open = useAsync(() => fetchOpenGroups(debounced), [debounced, refreshKey])
  const [createOpen, setCreateOpen] = useState(false)
  const [inviteFor, setInviteFor] = useState<Discussion | null>(null)
  const [busy, setBusy] = useState<number | null>(null)

  async function join(group: Discussion) {
    setBusy(group.id)
    try {
      await joinGroup(group.id)
      toast.success(`Bienvenue dans « ${group.nom} » !`)
      onOpenDiscussion(group.id)
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section>
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink-strong">Mes groupes</h2>
          <Button size="sm" className="gap-1.5" onClick={() => setCreateOpen(true)}>
            <PlusIcon className="size-4" aria-hidden="true" />
            Créer un groupe
          </Button>
        </div>
        {mine.loading && !mine.data && <Skeleton className="h-32 rounded-card" />}
        {mine.data?.length === 0 && (
          <EmptyState icon={UsersRoundIcon} title="Vous n’êtes dans aucun groupe" description="Créez-en un ou rejoignez un groupe ouvert." />
        )}
        <ul className="flex flex-col gap-3">
          {mine.data?.map((group) => (
            <li key={group.id} className="rounded-card bg-card p-4 shadow-card ring-1 ring-border">
              <GroupHeader group={group} />
              <div className="mt-3 flex gap-2">
                <Button size="sm" className="gap-1.5" onClick={() => onOpenDiscussion(group.id)}>
                  <MessageSquareIcon className="size-4" aria-hidden="true" />
                  Ouvrir
                  {group.non_lus > 0 && <span className="tabular rounded-pill bg-white/25 px-1.5 text-[10px]">{group.non_lus}</span>}
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setInviteFor(group)}>
                  <UserPlusIcon className="size-4" aria-hidden="true" />
                  Inviter
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-ink-strong">Découvrir des groupes ouverts</h2>
        <div className="relative mb-3">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <Input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un groupe…" aria-label="Rechercher un groupe" className="pl-9" />
        </div>
        {open.loading && !open.data && <Skeleton className="h-32 rounded-card" />}
        {open.data?.length === 0 && <EmptyState icon={GlobeIcon} title="Aucun groupe ouvert à rejoindre" />}
        <ul className="flex flex-col gap-3">
          {open.data?.map((group) => (
            <li key={group.id} className="rounded-card bg-card p-4 shadow-card ring-1 ring-border">
              <GroupHeader group={group} />
              <Button size="sm" variant="outline" className="mt-3 gap-1.5" disabled={busy === group.id} onClick={() => void join(group)}>
                <PlusIcon className="size-4" aria-hidden="true" />
                Rejoindre
              </Button>
            </li>
          ))}
        </ul>
      </section>

      {createOpen && (
        <CreateGroupDialog
          onClose={() => setCreateOpen(false)}
          onCreated={(group) => {
            setCreateOpen(false)
            onOpenDiscussion(group.id)
          }}
        />
      )}
      {inviteFor && <InviteToGroupDialog group={inviteFor} onClose={() => setInviteFor(null)} />}
    </div>
  )
}

function GroupHeader({ group }: { group: Discussion }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-deep text-ink-deep">
        <UsersRoundIcon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-ink-strong">{group.nom}</p>
        <p className="flex items-center gap-1.5 text-xs text-ink-muted">
          {group.est_ouvert ? <GlobeIcon className="size-3.5" aria-hidden="true" /> : <LockIcon className="size-3.5" aria-hidden="true" />}
          {group.est_ouvert ? 'Ouvert' : 'Sur invitation'} · {group.membres_count} membre(s)
        </p>
        {group.description && <p className="mt-1 line-clamp-2 text-sm text-ink-body">{group.description}</p>}
      </div>
    </div>
  )
}

function CreateGroupDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (group: Discussion) => void }) {
  const [nom, setNom] = useState('')
  const [description, setDescription] = useState('')
  const [ouvert, setOuvert] = useState(true)
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      const group = await createGroup({ nom: nom.trim(), description: description.trim(), est_ouvert: ouvert })
      toast.success('Groupe créé. Invitez des entrepreneurs à le rejoindre !')
      onCreated(group)
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Créer un groupe</DialogTitle>
          <DialogDescription>Un espace d’échange entre entrepreneurs : filière, région, projet commun…</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-ink-muted">Nom du groupe *</span>
            <Input required minLength={3} maxLength={120} value={nom} onChange={(event) => setNom(event.target.value)} placeholder="Ex. Transformateurs de manioc — Bénin" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-ink-muted">Description</span>
            <Textarea rows={3} maxLength={1000} value={description} onChange={(event) => setDescription(event.target.value)} />
          </label>
          <label className="flex items-start gap-3 rounded-field bg-row px-3 py-3">
            <Switch checked={ouvert} onCheckedChange={setOuvert} className="mt-0.5" />
            <span className="text-sm">
              <span className="block font-medium text-ink-strong">Groupe ouvert</span>
              <span className="text-xs text-ink-muted">
                {ouvert ? 'Tout entrepreneur peut le trouver et le rejoindre.' : 'Seules les personnes invitées peuvent le rejoindre.'}
              </span>
            </span>
          </label>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Annuler</Button>
            </DialogClose>
            <Button type="submit" disabled={saving || nom.trim().length < 3}>
              {saving ? 'Création…' : 'Créer le groupe'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function InviteToGroupDialog({ group, onClose }: { group: Discussion; onClose: () => void }) {
  const [search, setSearch] = useState('')
  const debounced = useDebounced(search)
  const { data, loading } = useAsync(() => fetchAnnuaire({ search: debounced }), [debounced])
  const [sent, setSent] = useState<Set<number>>(new Set())
  const members = new Set(group.membres.map((member) => member.id))

  async function invite(person: PersonneAnnuaire) {
    try {
      await sendInvitation({ destinataire_id: person.id, type: 'GROUPE', groupe_id: group.id })
      setSent((current) => new Set(current).add(person.id))
    } catch (cause) {
      toast.error(getApiError(cause).message)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Inviter dans « {group.nom} »</DialogTitle>
          <DialogDescription>Les personnes invitées reçoivent une invitation qu’elles peuvent accepter.</DialogDescription>
        </DialogHeader>
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <Input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un entrepreneur…" aria-label="Rechercher un entrepreneur" className="pl-9" />
        </div>
        <ul className="max-h-80 divide-y divide-border overflow-y-auto rounded-field ring-1 ring-border">
          {loading && !data && <li className="p-3"><Skeleton className="h-9 rounded-field" /></li>}
          {data?.results.map((person) => (
            <li key={person.id} className="flex items-center gap-3 px-3 py-2.5">
              <InitialAvatar name={person.nom} src={mediaUrl(person.photo)} className="size-8" />
              <span className="min-w-0 flex-1 truncate text-sm text-ink-strong">{person.nom}</span>
              {members.has(person.id) ? (
                <span className="text-xs text-ink-muted">Membre</span>
              ) : sent.has(person.id) ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-deep">
                  <CheckIcon className="size-3.5" aria-hidden="true" /> Invité
                </span>
              ) : (
                <Button size="sm" variant="outline" onClick={() => void invite(person)}>Inviter</Button>
              )}
            </li>
          ))}
        </ul>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button">Terminé</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
