import {
  ArrowRightIcon,
  BookOpenCheckIcon,
  BuildingIcon,
  CalendarClockIcon,
  CheckIcon,
  CompassIcon,
  GraduationCapIcon,
  MailIcon,
  MessageSquareIcon,
  SparklesIcon,
  UsersRoundIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { buttonVariants } from '@/components/ui/button'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/use-auth'
import {
  EmptyState,
  InitialAvatar,
  KpiTile,
  KpiTileSkeleton,
  SectionCard,
} from '@/features/dashboard/components/saei-widgets'
import { timeAgo } from '@/features/dashboard/saei-status'
import { getApiError } from '@/lib/api/errors'
import { fetchFormations, type Formation } from '@/lib/api/formations'
import {
  answerInvitation,
  fetchDiscussions,
  fetchEntrepreneurDashboard,
  fetchInvitations,
} from '@/lib/api/reseau'
import { PHASE_LABELS } from '@/lib/api/types'
import { useAsync } from '@/lib/use-async'
import { cn, formatDate, getDisplayName, mediaUrl } from '@/lib/utils'

function echeanceInfo(formation: Formation) {
  const echeance = formation.attribution?.echeance
  if (!echeance || formation.progression?.termine_le) return null
  const days = Math.ceil((new Date(echeance).getTime() - Date.now()) / 86_400_000)
  if (days < 0) return { label: `En retard (${formatDate(echeance)})`, late: true }
  if (days === 0) return { label: 'À terminer aujourd’hui', late: true }
  return { label: `Avant le ${formatDate(echeance)} · ${days} j`, late: days <= 3 }
}

export function EntrepreneurDashboardPage() {
  const { state } = useAuth()
  const navigate = useNavigate()
  const user = state.user
  const [refresh, setRefresh] = useState(0)
  const stats = useAsync(fetchEntrepreneurDashboard, [refresh])
  const attribuees = useAsync(() => fetchFormations({ attribuees: true }), [])
  const suivies = useAsync(() => fetchFormations({ mes: true }), [])
  const invitations = useAsync(fetchInvitations, [refresh])
  const discussions = useAsync(() => fetchDiscussions(), [refresh])
  const [busy, setBusy] = useState<number | null>(null)

  const assigned = attribuees.data?.results ?? []
  const enCours = assigned.filter((formation) => !formation.progression?.termine_le)
  const autres = (suivies.data?.results ?? []).filter((formation) => !formation.attribution)
  const received = (invitations.data ?? []).filter((item) => item.statut === 'EN_ATTENTE' && item.destinataire.id === user?.id)
  const recentDiscussions = (discussions.data ?? []).slice(0, 4)
  const s = stats.data

  async function respond(id: number, accept: boolean) {
    setBusy(id)
    try {
      const result = await answerInvitation(id, accept)
      setRefresh((value) => value + 1)
      if (accept && result.discussion_id) navigate(`/reseau?onglet=discussions&d=${result.discussion_id}`)
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="content-container space-y-5">
      <section className="relative overflow-hidden rounded-card bg-deep p-6 text-ink-deep shadow-card sm:p-7">
        <div className="pointer-events-none absolute -top-20 -right-10 size-64 rounded-full bg-white/5" aria-hidden="true" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-ink-deep-muted">Mon espace entrepreneur</p>
            <h1 className="mt-1 text-2xl font-semibold text-ink-deep">
              Bonjour, {getDisplayName(user?.first_name, user?.last_name, user?.email)}
            </h1>
            <p className="mt-1 text-sm text-ink-deep-muted">
              {s?.phase ? (
                <>Votre phase : <span className="font-medium text-ink-deep">{PHASE_LABELS[s.phase]}</span></>
              ) : (
                'Faites le diagnostic pour connaître votre phase de maturité.'
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/phase" className={cn(buttonVariants({ size: 'sm', variant: 'outline' }), 'gap-1.5 border-white/25 bg-white/10 text-ink-deep hover:bg-white/20 hover:text-ink-deep')}>
              <CompassIcon className="size-4" aria-hidden="true" />
              Ma phase
            </Link>
            <Link to="/reseau?onglet=entrepreneurs" className={cn(buttonVariants({ size: 'sm' }), 'gap-1.5')}>
              <UsersRoundIcon className="size-4" aria-hidden="true" />
              Trouver des entrepreneurs
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {!s ? (
          Array.from({ length: 4 }, (_, index) => <KpiTileSkeleton key={index} />)
        ) : (
          <>
            <KpiTile
              tone="deep"
              label="Formations attribuées"
              value={s.formations_attribuees}
              icon={GraduationCapIcon}
              progress={s.formations_attribuees ? s.formations_attribuees_terminees / s.formations_attribuees : 0}
              hint={`${s.formations_attribuees_terminees} terminée(s)`}
            />
            <KpiTile label="Invitations" value={s.invitations_recues} icon={MailIcon} hint="En attente de votre réponse" />
            <KpiTile label="Contacts & groupes" value={s.contacts + s.groupes} icon={UsersRoundIcon} hint={`${s.contacts} contact(s) · ${s.groupes} groupe(s)`} />
            <KpiTile label="Messages non lus" value={s.messages_non_lus} icon={MessageSquareIcon} hint="Dans vos discussions" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <SectionCard
          className="lg:col-span-3"
          icon={BookOpenCheckIcon}
          title="Formations attribuées par une structure"
          description="Lisez chaque module puis confirmez votre lecture."
          action={<Link to="/formations" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'text-deep')}>Catalogue</Link>}
        >
          {attribuees.loading && !attribuees.data ? (
            <div className="h-32 animate-pulse rounded-field bg-row" />
          ) : assigned.length === 0 ? (
            <EmptyState
              icon={GraduationCapIcon}
              title="Aucune formation attribuée"
              description="Quand une structure d’accompagnement vous attribue une formation, elle apparaît ici."
            />
          ) : (
            <ul className="flex flex-col gap-3">
              {[...enCours, ...assigned.filter((f) => f.progression?.termine_le)].map((formation) => {
                const pct = formation.progression?.pourcentage ?? 0
                const done = Boolean(formation.progression?.termine_le)
                const due = echeanceInfo(formation)
                return (
                  <li key={formation.id}>
                    <Link
                      to={`/formations/${formation.id}`}
                      className="flex items-center gap-4 rounded-field p-3 ring-1 ring-border transition-colors hover:bg-row"
                    >
                      <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-field bg-live text-deep">
                        {mediaUrl(formation.image) ? (
                          <img src={mediaUrl(formation.image) ?? ''} alt="" className="size-full object-cover" />
                        ) : (
                          <GraduationCapIcon className="size-5" aria-hidden="true" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink-strong">{formation.titre}</span>
                        <span className="flex flex-wrap items-center gap-x-3 text-xs text-ink-muted">
                          <span className="inline-flex items-center gap-1">
                            <BuildingIcon className="size-3.5" aria-hidden="true" />
                            {formation.attribution?.saei_nom}
                          </span>
                          {due && (
                            <span className={cn('inline-flex items-center gap-1', due.late && 'font-medium text-destructive')}>
                              <CalendarClockIcon className="size-3.5" aria-hidden="true" />
                              {due.label}
                            </span>
                          )}
                        </span>
                        <span className="mt-2 flex items-center gap-2">
                          <span className="h-1.5 flex-1 overflow-hidden rounded-pill bg-row">
                            <span className={cn('block h-full rounded-pill', done ? 'bg-deep' : 'bg-brand')} style={{ width: `${pct}%` }} />
                          </span>
                          <span className="tabular text-[11px] text-ink-muted">
                            {formation.progression?.modules_termines ?? 0}/{formation.progression?.modules_total ?? formation.modules_count} lus
                          </span>
                        </span>
                      </span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 rounded-pill bg-live px-2 py-1 text-[11px] font-medium text-deep">
                          <CheckIcon className="size-3.5" aria-hidden="true" /> Terminée
                        </span>
                      ) : (
                        <ArrowRightIcon className="size-4 text-ink-muted" aria-hidden="true" />
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
          {autres.length > 0 && (
            <p className="mt-4 text-xs text-ink-muted">
              + {autres.length} autre(s) formation(s) suivie(s) de votre propre initiative —{' '}
              <Link to="/formations" className="font-medium text-deep hover:underline">voir</Link>
            </p>
          )}
        </SectionCard>

        <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
          <SectionCard icon={MailIcon} title="Invitations reçues">
            {received.length === 0 ? (
              <p className="text-sm text-ink-muted">Aucune invitation en attente.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {received.slice(0, 4).map((invitation) => (
                  <li key={invitation.id} className="flex items-center gap-3">
                    <InitialAvatar name={invitation.emetteur.nom} src={mediaUrl(invitation.emetteur.photo)} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink-strong">{invitation.emetteur.nom}</p>
                      <p className="truncate text-xs text-ink-muted">
                        {invitation.type === 'GROUPE' ? `Groupe « ${invitation.groupe?.nom} »` : 'Mise en relation'}
                      </p>
                    </div>
                    <Button size="icon-sm" disabled={busy === invitation.id} onClick={() => void respond(invitation.id, true)} aria-label="Accepter">
                      <CheckIcon className="size-4" />
                    </Button>
                    <Button size="sm" variant="ghost" disabled={busy === invitation.id} onClick={() => void respond(invitation.id, false)}>
                      Refuser
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard
            icon={MessageSquareIcon}
            title="Discussions récentes"
            action={<Link to="/reseau" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'text-deep')}>Réseau</Link>}
          >
            {recentDiscussions.length === 0 ? (
              <EmptyState
                icon={UsersRoundIcon}
                title="Pas encore de discussion"
                description="Invitez un entrepreneur ou rejoignez un groupe ouvert."
                action={<Link to="/reseau?onglet=groupes" className={buttonVariants({ size: 'sm', variant: 'outline' })}>Voir les groupes</Link>}
              />
            ) : (
              <ul className="flex flex-col gap-1">
                {recentDiscussions.map((discussion) => (
                  <li key={discussion.id}>
                    <Link
                      to={`/reseau?onglet=discussions&d=${discussion.id}`}
                      className="flex items-center gap-3 rounded-field px-2 py-2 hover:bg-row"
                    >
                      {discussion.type === 'GROUPE' ? (
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-deep text-ink-deep">
                          <UsersRoundIcon className="size-4" aria-hidden="true" />
                        </span>
                      ) : (
                        <InitialAvatar name={discussion.titre} src={mediaUrl(discussion.interlocuteur?.photo)} />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink-strong">{discussion.titre}</span>
                        <span className="block truncate text-xs text-ink-muted">
                          {discussion.dernier_message?.content ?? 'Démarrez la conversation'}
                        </span>
                      </span>
                      <span className="flex flex-col items-end gap-1">
                        {discussion.dernier_message && (
                          <span className="text-[11px] text-ink-muted">{timeAgo(discussion.dernier_message.created_at)}</span>
                        )}
                        {discussion.non_lus > 0 && (
                          <span className="tabular rounded-pill bg-brand px-1.5 text-[10px] font-semibold text-white">{discussion.non_lus}</span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <Link
            to="/assistant"
            className="flex items-center gap-3 rounded-card bg-live px-5 py-4 text-sm text-deep ring-1 ring-brand/20 hover:bg-live/80"
          >
            <SparklesIcon className="size-5" aria-hidden="true" />
            <span className="flex-1">Une question sur votre projet ? Demandez à la Boussole IA.</span>
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  )
}
