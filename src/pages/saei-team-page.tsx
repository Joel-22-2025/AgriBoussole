import {
  CalendarIcon,
  CheckCircle2Icon,
  CircleDotIcon,
  ClipboardListIcon,
  GraduationCapIcon,
  ListTodoIcon,
  PlusIcon,
  StarIcon,
  Trash2Icon,
  UserRoundPlusIcon,
  UsersRoundIcon,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Navigate } from 'react-router-dom'
import { toast } from 'sonner'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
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
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/features/auth/use-auth'
import { PageHeader } from '@/features/dashboard/components/page-header'
import {
  EmptyState,
  InitialAvatar,
  KpiTile,
  SectionCard,
} from '@/features/dashboard/components/saei-widgets'
import { chartTooltipStyle } from '@/features/dashboard/saei-status'
import { getApiError } from '@/lib/api/errors'
import {
  addMembreEquipe,
  createTache,
  fetchEquipe,
  fetchEvaluations,
  fetchTaches,
  fetchSaeiEntrepreneurs,
  removeMembreEquipe,
  updateTacheStatut,
} from '@/lib/api/engagement'
import type { MembreEquipe, Tache } from '@/lib/api/types'
import { useAsync } from '@/lib/use-async'
import { cn, formatDate, mediaUrl } from '@/lib/utils'

const selectClass =
  'h-10 w-full rounded-field border border-border bg-field px-3 text-sm text-ink-body focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/30 focus-visible:outline-none'

const STATUTS: Array<{ value: Tache['statut']; label: string; icon: typeof ListTodoIcon; color: string }> = [
  { value: 'A_FAIRE', label: 'À faire', icon: ListTodoIcon, color: 'var(--warning)' },
  { value: 'EN_COURS', label: 'En cours', icon: CircleDotIcon, color: 'var(--chart-1)' },
  { value: 'TERMINEE', label: 'Terminée', icon: CheckCircle2Icon, color: 'var(--chart-4)' },
]

const TYPE_LABELS: Record<Tache['type_tache'], string> = { TACHE: 'Tâche', FORMATION: 'Formation' }

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} sur 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <StarIcon
          key={index}
          className={cn('size-3.5', index < Math.round(value) ? 'fill-warning text-warning' : 'text-border')}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

export function SaeiTeamPage() {
  const { state } = useAuth()
  const equipe = useAsync(fetchEquipe, [])
  const taches = useAsync(fetchTaches, [])
  const evaluations = useAsync(fetchEvaluations, [])
  const entrepreneurs = useAsync(() => fetchSaeiEntrepreneurs({}), [])

  const [entrepreneurId, setEntrepreneurId] = useState('')
  const [role, setRole] = useState('')
  const [membreId, setMembreId] = useState('')
  const [titre, setTitre] = useState('')
  const [description, setDescription] = useState('')
  const [typeTache, setTypeTache] = useState<Tache['type_tache']>('TACHE')
  const [dateEcheance, setDateEcheance] = useState('')
  const [memberOpen, setMemberOpen] = useState(false)
  const [taskOpen, setTaskOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [removing, setRemoving] = useState<MembreEquipe | null>(null)

  const tacheList = useMemo(() => taches.data?.results ?? [], [taches.data])
  const evaluationList = useMemo(() => evaluations.data?.results ?? [], [evaluations.data])
  const notes = useMemo(
    () =>
      [5, 4, 3, 2, 1].map((note) => ({
        name: `${note} ★`,
        value: evaluationList.filter((evaluation) => Math.round(evaluation.note) === note).length,
      })),
    [evaluationList],
  )

  if (state.user && state.user.role !== 'SAEI') return <Navigate to="/" replace />

  const membres = equipe.data?.results ?? []
  const done = tacheList.filter((tache) => tache.statut === 'TERMINEE').length
  const average = evaluationList.length
    ? evaluationList.reduce((sum, evaluation) => sum + evaluation.note, 0) / evaluationList.length
    : null

  async function handleAddMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!entrepreneurId) return
    setSaving(true)
    try {
      await addMembreEquipe(Number(entrepreneurId), role)
      toast.success('Membre ajouté à l’équipe.')
      setEntrepreneurId('')
      setRole('')
      setMemberOpen(false)
      await equipe.reload()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setSaving(false)
    }
  }

  async function handleRemoveMember(membre: MembreEquipe) {
    setSaving(true)
    try {
      await removeMembreEquipe(membre.id)
      toast.success('Membre retiré de l’équipe.')
      setRemoving(null)
      await equipe.reload()
      await taches.reload()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setSaving(false)
    }
  }

  async function handleCreateTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!membreId) {
      toast.error('Sélectionnez un membre de l’équipe.')
      return
    }
    setSaving(true)
    try {
      await createTache({
        membre: Number(membreId),
        titre,
        description,
        type_tache: typeTache,
        statut: 'A_FAIRE',
        date_echeance: dateEcheance || null,
      })
      toast.success('Tâche ou formation créée.')
      setTitre('')
      setDescription('')
      setDateEcheance('')
      setTaskOpen(false)
      await taches.reload()
      await equipe.reload()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setSaving(false)
    }
  }

  async function handleStatut(tache: Tache, statut: Tache['statut']) {
    try {
      await updateTacheStatut(tache.id, statut)
      await taches.reload()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    }
  }

  return (
    <div className="content-container">
      <PageHeader
        eyebrow="Espace SAEI"
        title="Mon équipe"
        description="Constituez votre équipe, répartissez les tâches et suivez les évaluations des entrepreneurs."
        actions={
      <>
        <Dialog open={memberOpen} onOpenChange={setMemberOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2">
              <UserRoundPlusIcon className="size-4" />
              Ajouter un membre
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Ajouter un membre à l’équipe</DialogTitle>
              <DialogDescription>
                L’entrepreneur ajouté pourra recevoir des tâches et être évalué.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddMember} className="flex flex-col gap-3">
              <label className="text-xs font-medium text-ink-muted" htmlFor="membre-entrepreneur">Entrepreneur</label>
              <select id="membre-entrepreneur" className={selectClass} value={entrepreneurId} onChange={(e) => setEntrepreneurId(e.target.value)}>
                <option value="">Sélectionner un entrepreneur</option>
                {entrepreneurs.data?.results.map((entrepreneur) => (
                  <option key={entrepreneur.id} value={entrepreneur.id}>
                    {entrepreneur.nom} — {entrepreneur.user.email}
                  </option>
                ))}
              </select>
              <label className="text-xs font-medium text-ink-muted" htmlFor="membre-role">Rôle (facultatif)</label>
              <Input id="membre-role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Ex. Chargé de projet" />
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline" disabled={saving}>Annuler</Button>
                </DialogClose>
                <Button type="submit" disabled={saving || !entrepreneurId} className="gap-2">
                  <PlusIcon className="size-4" />
                  Ajouter
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={taskOpen} onOpenChange={setTaskOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <PlusIcon className="size-4" />
              Nouvelle tâche
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>Nouvelle tâche ou formation</DialogTitle>
              <DialogDescription>
                Affectez une action à un membre de votre équipe et fixez, si besoin, une échéance.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateTask} className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-ink-muted" htmlFor="tache-membre">Membre</label>
                <select id="tache-membre" className={selectClass} value={membreId} onChange={(e) => setMembreId(e.target.value)}>
                  <option value="">Sélectionner un membre</option>
                  {equipe.data?.results.map((membre) => (
                    <option key={membre.id} value={membre.id}>
                      {membre.entrepreneur.nom}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-ink-muted" htmlFor="tache-titre">Titre</label>
                <Input id="tache-titre" required value={titre} onChange={(e) => setTitre(e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-medium text-ink-muted" htmlFor="tache-type">Type</label>
                <select id="tache-type" className={selectClass} value={typeTache} onChange={(e) => setTypeTache(e.target.value as Tache['type_tache'])}>
                  <option value="TACHE">Tâche</option>
                  <option value="FORMATION">Formation</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-ink-muted" htmlFor="tache-echeance">Date d’échéance</label>
                <Input id="tache-echeance" type="date" value={dateEcheance} onChange={(e) => setDateEcheance(e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-ink-muted" htmlFor="tache-description">Description (facultatif)</label>
                <Textarea id="tache-description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <DialogFooter className="sm:col-span-2">
                <DialogClose asChild>
                  <Button type="button" variant="outline" disabled={saving}>Annuler</Button>
                </DialogClose>
                <Button type="submit" disabled={saving}>Créer</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile tone="deep" label="Membres" value={membres.length} icon={UsersRoundIcon} hint="Entrepreneurs dans votre équipe" />
        <KpiTile
          label="Tâches en cours"
          value={tacheList.filter((tache) => tache.statut !== 'TERMINEE').length}
          icon={ClipboardListIcon}
          hint={`${tacheList.filter((tache) => tache.type_tache === 'FORMATION').length} formation(s) assignée(s)`}
        />
        <KpiTile
          label="Achèvement"
          value={tacheList.length ? `${Math.round((done / tacheList.length) * 100)}%` : '—'}
          icon={CheckCircle2Icon}
          progress={tacheList.length ? done / tacheList.length : 0}
          hint={`${done} terminée(s) sur ${tacheList.length}`}
        />
        <KpiTile
          label="Note moyenne"
          value={average === null ? '—' : average.toFixed(1)}
          icon={StarIcon}
          progress={(average ?? 0) / 5}
          hint={`${evaluationList.length} évaluation(s)`}
        />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[320px_1fr]">
        <SectionCard icon={UsersRoundIcon} title="Membres" description="Rôle, tâches et note de chacun." bodyClassName="px-3 sm:px-3">
          {membres.length === 0 ? (
            <EmptyState
              className="mx-2"
              icon={UserRoundPlusIcon}
              title="Aucun membre"
              description="Ajoutez des entrepreneurs pour leur confier des tâches."
              action={
                <Button size="sm" variant="outline" onClick={() => setMemberOpen(true)}>
                  Ajouter un membre
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border">
              {membres.map((membre) => (
                <li key={membre.id} className="group flex items-center gap-3 px-2 py-3">
                  <InitialAvatar name={membre.entrepreneur.nom} src={mediaUrl(membre.entrepreneur.photo_profil)} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-strong">{membre.entrepreneur.nom}</p>
                    <p className="truncate text-xs text-ink-muted">{membre.role || 'Membre'}</p>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-muted">
                      <span className="tabular">{membre.taches_count} tâche(s)</span>
                      {membre.note_moyenne !== null && <Stars value={membre.note_moyenne} />}
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={`Retirer ${membre.entrepreneur.nom}`}
                    onClick={() => setRemoving(membre)}
                  >
                    <Trash2Icon className="size-4 text-ink-muted" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <section aria-label="Tableau des tâches" className="grid gap-3 md:grid-cols-3">
          {STATUTS.map((column) => {
            const items = tacheList.filter((tache) => tache.statut === column.value)
            return (
              <div key={column.value} className="flex flex-col rounded-card bg-row/70 p-3 ring-1 ring-border">
                <header className="mb-3 flex items-center gap-2 px-1">
                  <span className="size-2 rounded-full" style={{ background: column.color }} aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-ink-strong">{column.label}</h2>
                  <span className="tabular ml-auto rounded-pill bg-card px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                    {items.length}
                  </span>
                </header>
                <div className="flex flex-1 flex-col gap-2">
                  {items.length === 0 && (
                    <p className="rounded-field border border-dashed border-border px-3 py-6 text-center text-xs text-ink-muted">
                      Aucune tâche
                    </p>
                  )}
                  {items.map((tache) => {
                    const late =
                      tache.statut !== 'TERMINEE' &&
                      tache.date_echeance !== null &&
                      new Date(tache.date_echeance).getTime() < new Date().setHours(0, 0, 0, 0)
                    return (
                      <article key={tache.id} className="rounded-field bg-card p-3 shadow-card ring-1 ring-border">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                          {tache.type_tache === 'FORMATION' ? (
                            <GraduationCapIcon className="size-3.5" aria-hidden="true" />
                          ) : (
                            <ClipboardListIcon className="size-3.5" aria-hidden="true" />
                          )}
                          {TYPE_LABELS[tache.type_tache]}
                        </div>
                        <p className="mt-1 text-sm font-medium text-ink-strong">{tache.titre}</p>
                        {tache.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-ink-body">{tache.description}</p>
                        )}
                        <div className="mt-3 flex items-center gap-2">
                          <InitialAvatar
                            name={tache.membre_detail.entrepreneur.nom}
                            className="size-6 text-[10px]"
                          />
                          <span className="min-w-0 flex-1 truncate text-xs text-ink-muted">
                            {tache.membre_detail.entrepreneur.nom}
                          </span>
                          {tache.date_echeance && (
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 text-[11px]',
                                late ? 'font-medium text-destructive' : 'text-ink-muted',
                              )}
                            >
                              <CalendarIcon className="size-3" aria-hidden="true" />
                              {formatDate(tache.date_echeance)}
                            </span>
                          )}
                        </div>
                        <div className="mt-3 flex gap-1 border-t border-border pt-2">
                          {STATUTS.filter((target) => target.value !== tache.statut).map((target) => (
                            <Button
                              key={target.value}
                              type="button"
                              size="sm"
                              variant="ghost"
                              className="h-7 flex-1 gap-1 px-2 text-[11px]"
                              onClick={() => void handleStatut(tache, target.value)}
                            >
                              <target.icon className="size-3" aria-hidden="true" />
                              {target.label}
                            </Button>
                          ))}
                        </div>
                      </article>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </section>
      </div>

      <SectionCard
        className="mt-5"
        icon={StarIcon}
        title="Évaluations reçues"
        description="Ce que les entrepreneurs pensent de l’accompagnement de votre équipe."
      >
        {evaluationList.length === 0 ? (
          <EmptyState icon={StarIcon} title="Aucune évaluation pour le moment" />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            <div>
              <div className="flex items-end gap-2">
                <span className="tabular text-4xl leading-none font-bold text-ink-strong">{average?.toFixed(1)}</span>
                <span className="pb-1 text-sm text-ink-muted">/ 5</span>
              </div>
              <div className="mt-2">
                <Stars value={average ?? 0} />
              </div>
              <div className="mt-4 h-[150px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={notes} layout="vertical" margin={{ top: 0, right: 24, bottom: 0, left: 0 }}>
                    <XAxis type="number" hide allowDecimals={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={36}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                    />
                    <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: 'var(--bg-row)' }} formatter={(value) => [value, 'Évaluations']} />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={12} background={{ fill: 'var(--bg-row)', radius: 6 }}>
                      {notes.map((entry, index) => (
                        <Cell key={entry.name} fill={`var(--chart-${index + 1})`} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <ul className="grid content-start gap-3 md:grid-cols-2">
              {evaluationList.map((evaluation) => (
                <li key={evaluation.id} className="rounded-field bg-row p-4 text-sm">
                  <div className="flex items-center gap-3">
                    <InitialAvatar name={evaluation.entrepreneur.nom} src={mediaUrl(evaluation.entrepreneur.photo_profil)} className="size-8" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-ink-strong">{evaluation.entrepreneur.nom}</p>
                      <p className="text-[11px] text-ink-muted">{formatDate(evaluation.created_at)}</p>
                    </div>
                    <Stars value={evaluation.note} />
                  </div>
                  {evaluation.commentaire && <p className="mt-2 text-ink-body">« {evaluation.commentaire} »</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </SectionCard>

      <AlertDialog open={Boolean(removing)} onOpenChange={(open) => !open && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Retirer ce membre de l’équipe ?</AlertDialogTitle>
            <AlertDialogDescription>
              {removing?.entrepreneur.nom} ne fera plus partie de votre équipe. Ses tâches associées
              pourront être supprimées.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={saving}
              onClick={(event) => {
                event.preventDefault()
                if (removing) void handleRemoveMember(removing)
              }}
            >
              Retirer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
