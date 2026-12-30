import {
  BriefcaseBusinessIcon,
  CalendarIcon,
  CheckIcon,
  ClipboardListIcon,
  HourglassIcon,
  InboxIcon,
  PlusIcon,
  SearchCheckIcon,
  UsersIcon,
  XIcon,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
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
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/features/auth/use-auth'
import { PageHeader } from '@/features/dashboard/components/page-header'
import {
  EmptyState,
  InitialAvatar,
  KpiTile,
  KpiTileSkeleton,
  StatusPill,
} from '@/features/dashboard/components/saei-widgets'
import { CANDIDATURE_STATUS, OFFRE_STATUS, timeAgo } from '@/features/dashboard/saei-status'
import { getApiError } from '@/lib/api/errors'
import { createOffre, fetchCandidatures, fetchOffres, updateCandidatureStatut } from '@/lib/api/engagement'
import type { Candidature } from '@/lib/api/types'
import { useAsync } from '@/lib/use-async'
import { cn, formatDate, mediaUrl } from '@/lib/utils'

const OFFER_TYPES = ['Incubation', 'Accélération', 'Financement', 'Formation', 'Mentorat', 'Appui technique']

type StatusFilter = Candidature['statut'] | 'ALL'

const ACTIONS: Array<{ statut: Candidature['statut']; label: string; icon: typeof CheckIcon }> = [
  { statut: 'EN_COURS', label: 'Mettre en étude', icon: SearchCheckIcon },
  { statut: 'ACCEPTEE', label: 'Accepter', icon: CheckIcon },
  { statut: 'REFUSEE', label: 'Refuser', icon: XIcon },
]

function isExpired(date: string | null) {
  if (!date) return false
  return new Date(date).getTime() < new Date().setHours(0, 0, 0, 0)
}

const emptyForm = {
  titre: '',
  programme: '',
  description: '',
  conditions_eligibilite: '',
  type_offre: 'Incubation',
  date_limite: '',
}

export function SaeiOffersPage() {
  const { state } = useAuth()
  const [form, setForm] = useState(emptyForm)
  const [createOpen, setCreateOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState<StatusFilter>('ALL')
  const [updating, setUpdating] = useState<number | null>(null)

  const offres = useAsync(fetchOffres, [])
  const candidatures = useAsync(fetchCandidatures, [])

  const candidatureList = useMemo(
    () =>
      [...(candidatures.data?.results ?? [])].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      ),
    [candidatures.data],
  )
  const offreList = offres.data?.results ?? []
  const counts = useMemo(() => {
    const result: Record<StatusFilter, number> = { ALL: candidatureList.length, ENVOYEE: 0, EN_COURS: 0, ACCEPTEE: 0, REFUSEE: 0 }
    for (const item of candidatureList) result[item.statut] += 1
    return result
  }, [candidatureList])
  const visible = filter === 'ALL' ? candidatureList : candidatureList.filter((item) => item.statut === filter)

  if (state.user && state.user.role !== 'SAEI') return <Navigate to="/" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      await createOffre({
        ...form,
        date_limite: form.date_limite || null,
        statut: 'PUBLIEE',
      })
      toast.success('Offre publiée avec succès.')
      setForm(emptyForm)
      setCreateOpen(false)
      await offres.reload()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setSaving(false)
    }
  }

  async function handleStatut(candidature: Candidature, statut: string) {
    setUpdating(candidature.id)
    try {
      await updateCandidatureStatut(candidature.id, statut)
      toast.success('Statut de la candidature mis à jour.')
      await candidatures.reload()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="content-container">
      <PageHeader
        eyebrow="Espace SAEI"
        title="Mes offres"
        description="Publiez des opportunités et suivez les candidatures reçues."
        actions={
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <PlusIcon className="size-4" />
                Nouvelle offre
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Créer une offre</DialogTitle>
                <DialogDescription>
                  Décrivez l’opportunité et ses conditions d’éligibilité. L’offre sera
                  visible par tous les entrepreneurs dès sa publication.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="offre-titre">Titre de l’offre</Label>
                  <Input
                    id="offre-titre"
                    required
                    value={form.titre}
                    onChange={(event) => setForm({ ...form, titre: event.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="offre-programme">Programme / filière</Label>
                  <Input
                    id="offre-programme"
                    value={form.programme}
                    onChange={(event) => setForm({ ...form, programme: event.target.value })}
                    placeholder="Ex. Incubation agri"
                  />
                </div>
                <div>
                  <Label htmlFor="offre-type">Type d’offre</Label>
                  <Input
                    id="offre-type"
                    list="offre-types"
                    value={form.type_offre}
                    onChange={(event) => setForm({ ...form, type_offre: event.target.value })}
                  />
                  <datalist id="offre-types">
                    {OFFER_TYPES.map((type) => (
                      <option key={type} value={type} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <Label htmlFor="offre-date">Date limite</Label>
                  <Input
                    id="offre-date"
                    type="date"
                    value={form.date_limite}
                    onChange={(event) => setForm({ ...form, date_limite: event.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="offre-description">Description</Label>
                  <Textarea
                    id="offre-description"
                    required
                    rows={3}
                    value={form.description}
                    onChange={(event) => setForm({ ...form, description: event.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="offre-conditions">Conditions d’éligibilité</Label>
                  <Textarea
                    id="offre-conditions"
                    required
                    rows={3}
                    value={form.conditions_eligibilite}
                    onChange={(event) => setForm({ ...form, conditions_eligibilite: event.target.value })}
                    placeholder="Ex. Avoir un projet agricole au Bénin, être entreprise déclarée…"
                  />
                </div>
                <DialogFooter className="sm:col-span-2">
                  <DialogClose asChild>
                    <Button type="button" variant="outline" disabled={saving}>Annuler</Button>
                  </DialogClose>
                  <Button type="submit" disabled={saving}>
                    {saving ? 'Publication…' : 'Publier l’offre'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {candidatures.loading && !candidatures.data ? (
          Array.from({ length: 4 }, (_, index) => <KpiTileSkeleton key={index} />)
        ) : (
          <>
            <KpiTile tone="deep" label="À traiter" value={counts.ENVOYEE} icon={HourglassIcon} hint="Candidatures sans réponse" />
            <KpiTile label="Candidatures" value={counts.ALL} icon={ClipboardListIcon} hint={`${counts.EN_COURS} en étude`} />
            <KpiTile
              label="Acceptées"
              value={counts.ACCEPTEE}
              icon={CheckIcon}
              progress={counts.ALL ? counts.ACCEPTEE / counts.ALL : 0}
              hint={counts.ALL ? `${Math.round((counts.ACCEPTEE / counts.ALL) * 100)}% des candidatures` : 'Aucune candidature'}
            />
            <KpiTile
              label="Offres"
              value={offreList.length}
              icon={BriefcaseBusinessIcon}
              hint={`${offreList.filter((offre) => offre.statut === 'PUBLIEE').length} publiée(s)`}
            />
          </>
        )}
      </div>

      {(offres.error || candidatures.error) && (
        <p className="mt-4 rounded-field bg-row px-4 py-3 text-sm text-ink-body" role="alert">
          {offres.error || candidatures.error}
        </p>
      )}

      <Tabs defaultValue="candidatures" className="mt-6">
        <TabsList>
          <TabsTrigger value="candidatures">Candidatures ({counts.ALL})</TabsTrigger>
          <TabsTrigger value="offres">Mes offres ({offreList.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="candidatures" className="mt-4">
          <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filtrer par statut">
            {(['ALL', 'ENVOYEE', 'EN_COURS', 'ACCEPTEE', 'REFUSEE'] as const).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs font-medium transition-colors',
                  filter === key
                    ? 'border-deep bg-deep text-ink-deep'
                    : 'border-border bg-card text-ink-body hover:bg-row',
                )}
              >
                {key !== 'ALL' && (
                  <span className="size-1.5 rounded-full" style={{ background: CANDIDATURE_STATUS[key].color }} aria-hidden="true" />
                )}
                {key === 'ALL' ? 'Toutes' : CANDIDATURE_STATUS[key].label}
                <span className="tabular opacity-70">{counts[key]}</span>
              </button>
            ))}
          </div>

          {candidatures.loading && !candidatures.data ? (
            <div className="grid gap-3 lg:grid-cols-2">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-40 rounded-card" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <EmptyState
              icon={InboxIcon}
              title={filter === 'ALL' ? 'Aucune candidature reçue' : 'Aucune candidature avec ce statut'}
              description="Les entrepreneurs candidatent depuis la page Offres de leur espace."
            />
          ) : (
            <ul className="grid gap-3 lg:grid-cols-2">
              {visible.map((candidature) => (
                <li
                  key={candidature.id}
                  className="flex min-w-0 flex-col gap-3 rounded-card bg-card p-4 shadow-card ring-1 ring-border"
                >
                  <div className="flex items-start gap-3">
                    <InitialAvatar
                      name={candidature.entrepreneur.nom}
                      src={mediaUrl(candidature.entrepreneur.photo_profil)}
                      className="size-10"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-ink-strong">{candidature.entrepreneur.nom}</p>
                      <p className="truncate text-xs text-ink-muted">
                        {candidature.offre.titre} · {timeAgo(candidature.created_at)}
                      </p>
                    </div>
                    <StatusPill status={CANDIDATURE_STATUS[candidature.statut]} />
                  </div>
                  <p className="line-clamp-3 rounded-field bg-row px-3 py-2 text-sm text-ink-body">
                    {candidature.message || <span className="text-ink-muted italic">Aucun message joint.</span>}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {ACTIONS.filter((action) => action.statut !== candidature.statut).map((action) => (
                      <Button
                        key={action.statut}
                        type="button"
                        size="sm"
                        variant={action.statut === 'ACCEPTEE' ? 'default' : 'outline'}
                        className={cn('gap-1.5', action.statut === 'REFUSEE' && 'text-destructive hover:text-destructive')}
                        disabled={updating === candidature.id}
                        onClick={() => void handleStatut(candidature, action.statut)}
                      >
                        <action.icon className="size-3.5" aria-hidden="true" />
                        {action.label}
                      </Button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="offres" className="mt-4">
          {offres.loading && !offres.data ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }, (_, index) => (
                <Skeleton key={index} className="h-48 rounded-card" />
              ))}
            </div>
          ) : offreList.length === 0 ? (
            <EmptyState
              icon={BriefcaseBusinessIcon}
              title="Aucune offre pour le moment"
              description="Publiez une première opportunité : elle sera visible par tous les entrepreneurs."
              action={
                <Button size="sm" className="gap-1.5" onClick={() => setCreateOpen(true)}>
                  <PlusIcon className="size-4" aria-hidden="true" />
                  Nouvelle offre
                </Button>
              }
            />
          ) : (
            <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {offreList.map((offre) => {
                const expired = isExpired(offre.date_limite)
                return (
                  <li
                    key={offre.id}
                    className="flex min-w-0 flex-col rounded-card bg-card p-5 shadow-card ring-1 ring-border"
                  >
                    <div className="flex items-center justify-between gap-2">
                      {offre.type_offre ? (
                        <Badge variant="secondary" className="text-[11px]">{offre.type_offre}</Badge>
                      ) : (
                        <span />
                      )}
                      <StatusPill status={OFFRE_STATUS[offre.statut]} />
                    </div>
                    <h3 className="mt-3 font-semibold text-ink-strong">{offre.titre}</h3>
                    {offre.programme && <p className="text-xs text-ink-muted">{offre.programme}</p>}
                    <p className="mt-2 mb-4 line-clamp-3 text-sm text-ink-body">{offre.description}</p>
                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3 text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <UsersIcon className="size-3.5" aria-hidden="true" />
                        <span className="tabular font-medium text-ink-strong">{offre.candidatures_count}</span>
                        candidature(s)
                      </span>
                      {offre.date_limite && (
                        <span className={cn('inline-flex items-center gap-1.5', expired && 'text-destructive')}>
                          <CalendarIcon className="size-3.5" aria-hidden="true" />
                          {expired ? 'Expirée le ' : 'Jusqu’au '}
                          {formatDate(offre.date_limite)}
                        </span>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
