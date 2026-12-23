import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowUpIcon,
  EyeIcon,
  EyeOffIcon,
  FileIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  VideoIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PageHeader } from '@/features/dashboard/components/page-header'
import {
  FormationFormDialog,
  ModuleFormDialog,
  ProgressBar,
} from '@/features/formations/formation-ui'
import { getApiError } from '@/lib/api/errors'
import {
  deleteFormation,
  deleteModule,
  fetchFormation,
  fetchInscrits,
  updateFormation,
  updateModule,
  type ModuleFormation,
} from '@/lib/api/formations'
import { PAYS_LABELS, PHASE_LABELS, type PhaseKey } from '@/lib/api/types'
import { useAsync } from '@/lib/use-async'
import { cn, formatDate } from '@/lib/utils'

export function SaeiFormationDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const formation = useAsync(() => fetchFormation(id), [id])
  const inscrits = useAsync(() => fetchInscrits(Number(id)), [id])
  const [editOpen, setEditOpen] = useState(false)
  const [moduleDialog, setModuleDialog] = useState<{ module?: ModuleFormation } | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState(false)

  const data = formation.data
  if (formation.error && !data) {
    return (
      <div className="content-container">
        <p className="rounded-field bg-row px-4 py-3 text-sm text-ink-body">{formation.error}</p>
      </div>
    )
  }
  if (!data) {
    return (
      <div className="content-container" aria-hidden="true">
        <Skeleton className="h-10 w-2/3 rounded-field bg-row" />
        <Skeleton className="mt-5 h-64 rounded-card bg-row" />
      </div>
    )
  }

  const published = data.statut === 'PUBLIEE'
  const modules = data.modules

  async function togglePublish() {
    if (!data) return
    if (!published && modules.length === 0) {
      toast.error('Ajoutez au moins un module avant de publier.')
      return
    }
    setBusy(true)
    try {
      await updateFormation(data.id, { statut: published ? 'BROUILLON' : 'PUBLIEE' })
      toast.success(published ? 'Formation repassée en brouillon.' : 'Formation publiée : les entrepreneurs peuvent s’inscrire.')
      await formation.reload()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }

  async function moveModule(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= modules.length) return
    const reordered = [...modules]
    ;[reordered[index], reordered[target]] = [reordered[target], reordered[index]]
    setBusy(true)
    try {
      await Promise.all(reordered.map((module, position) => updateModule(module.id, { ordre: position + 1 })))
      await formation.reload()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }

  async function removeModule(module: ModuleFormation) {
    if (!window.confirm(`Supprimer le module « ${module.titre} » ?`)) return
    try {
      await deleteModule(module.id)
      toast.success('Module supprimé.')
      await formation.reload()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    }
  }

  async function handleDelete() {
    if (!data) return
    setBusy(true)
    try {
      await deleteFormation(data.id)
      toast.success('Formation supprimée.')
      navigate('/saei/formations')
    } catch (cause) {
      toast.error(getApiError(cause).message)
      setBusy(false)
    }
  }

  return (
    <div className="content-container">
      <Button asChild variant="ghost" size="sm" className="mb-3 -ml-2">
        <Link to="/saei/formations">
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          Mes formations
        </Link>
      </Button>

      <PageHeader
        eyebrow={published ? 'Formation publiée' : 'Brouillon'}
        title={data.titre}
        description={data.description}
        actions={
          <>
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <PencilIcon className="size-4" aria-hidden="true" />
              Modifier
            </Button>
            <Button onClick={() => void togglePublish()} disabled={busy} variant={published ? 'outline' : 'default'}>
              {published ? <EyeOffIcon className="size-4" aria-hidden="true" /> : <EyeIcon className="size-4" aria-hidden="true" />}
              {published ? 'Dépublier' : 'Publier'}
            </Button>
            <Button
              variant="ghost"
              className="text-destructive hover:text-destructive"
              onClick={() => setConfirmDelete(true)}
              aria-label="Supprimer la formation"
            >
              <Trash2Icon className="size-4" aria-hidden="true" />
            </Button>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        <Badge className={cn('h-6', published ? 'bg-live text-brand-hover' : 'bg-warning/90 text-ink-strong')}>
          {published ? 'Publiée' : 'Brouillon'}
        </Badge>
        {data.phase_cible && <Badge variant="secondary">{PHASE_LABELS[data.phase_cible as PhaseKey]}</Badge>}
        {data.filiere && <Badge variant="secondary">{data.filiere}</Badge>}
        {data.duree && <Badge variant="secondary">{data.duree}</Badge>}
      </div>

      {data.objectifs && (
        <section className="mb-5 rounded-card bg-card p-6 shadow-card ring-1 ring-border">
          <h2 className="text-lg font-semibold text-ink-strong">Objectifs</h2>
          <p className="mt-2 text-sm whitespace-pre-line text-ink-body">{data.objectifs}</p>
        </section>
      )}

      <section className="rounded-card bg-card p-6 shadow-card ring-1 ring-border">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-ink-strong">Modules</h2>
            <p className="text-[13px] text-ink-muted">
              {modules.length} module{modules.length > 1 ? 's' : ''} · suivis dans cet ordre par les entrepreneurs.
            </p>
          </div>
          <Button onClick={() => setModuleDialog({})}>
            <PlusIcon className="size-4" aria-hidden="true" />
            Ajouter un module
          </Button>
        </div>

        {modules.length === 0 ? (
          <p className="mt-4 rounded-field bg-row px-4 py-6 text-center text-sm text-ink-muted">
            Aucun module. Ajoutez la première leçon de votre parcours.
          </p>
        ) : (
          <ol className="mt-4 flex flex-col gap-2">
            {modules.map((module, index) => (
              <li key={module.id} className="flex flex-wrap items-center gap-3 rounded-field bg-row px-4 py-3">
                <span className="tabular flex size-7 shrink-0 items-center justify-center rounded-full bg-deep text-xs font-semibold text-ink-deep">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink-strong">{module.titre}</p>
                  <p className="flex flex-wrap gap-x-3 text-xs text-ink-muted">
                    {module.duree_minutes && <span>{module.duree_minutes} min</span>}
                    {module.video_url && (
                      <span className="inline-flex items-center gap-1">
                        <VideoIcon className="size-3" aria-hidden="true" /> vidéo
                      </span>
                    )}
                    {module.fichier && (
                      <span className="inline-flex items-center gap-1">
                        <FileIcon className="size-3" aria-hidden="true" /> support
                      </span>
                    )}
                    {!module.contenu && !module.video_url && !module.fichier && <span>contenu à compléter</span>}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button size="icon-sm" variant="ghost" disabled={busy || index === 0} onClick={() => void moveModule(index, -1)} aria-label="Monter le module">
                    <ArrowUpIcon className="size-4" aria-hidden="true" />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    disabled={busy || index === modules.length - 1}
                    onClick={() => void moveModule(index, 1)}
                    aria-label="Descendre le module"
                  >
                    <ArrowDownIcon className="size-4" aria-hidden="true" />
                  </Button>
                  <Button size="icon-sm" variant="ghost" onClick={() => setModuleDialog({ module })} aria-label="Modifier le module">
                    <PencilIcon className="size-4" aria-hidden="true" />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    onClick={() => void removeModule(module)}
                    aria-label="Supprimer le module"
                  >
                    <Trash2Icon className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="mt-5 rounded-card bg-card p-6 shadow-card ring-1 ring-border">
        <h2 className="text-lg font-semibold text-ink-strong">Entrepreneurs inscrits</h2>
        <p className="text-[13px] text-ink-muted">Progression de chaque inscrit dans le parcours.</p>
        {inscrits.data && inscrits.data.length === 0 && (
          <p className="mt-4 rounded-field bg-row px-4 py-6 text-center text-sm text-ink-muted">
            {published ? 'Aucun inscrit pour le moment.' : 'Publiez la formation pour recevoir des inscriptions.'}
          </p>
        )}
        {inscrits.data && inscrits.data.length > 0 && (
          <div className="mt-4 overflow-x-auto rounded-field border border-border">
            <Table>
              <TableHeader>
                <TableRow className="bg-row hover:bg-row">
                  {['Entrepreneur', 'Pays', 'Phase', 'Inscrit le', 'Progression'].map((label) => (
                    <TableHead key={label} className="text-[11px] tracking-[0.04em] text-ink-muted uppercase first:pl-3">
                      {label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {inscrits.data.map((inscrit) => (
                  <TableRow key={inscrit.id}>
                    <TableCell className="pl-3">
                      <p className="font-medium text-ink-strong">{inscrit.nom}</p>
                      <p className="text-xs text-ink-muted">{inscrit.email}</p>
                    </TableCell>
                    <TableCell>{PAYS_LABELS[inscrit.pays]}</TableCell>
                    <TableCell>{inscrit.phase ? PHASE_LABELS[inscrit.phase] : '—'}</TableCell>
                    <TableCell className="tabular">{formatDate(inscrit.created_at)}</TableCell>
                    <TableCell className="min-w-40">
                      <ProgressBar value={inscrit.progression.pourcentage} />
                      <p className="mt-1 text-xs text-ink-muted">
                        {inscrit.progression.modules_termines}/{inscrit.progression.modules_total} modules
                        {inscrit.progression.termine_le && ' · terminé'}
                      </p>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      {editOpen && (
        <FormationFormDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          formation={data}
          onSaved={() => void formation.reload()}
        />
      )}
      {moduleDialog && (
        <ModuleFormDialog
          key={moduleDialog.module?.id ?? 'new'}
          open
          onOpenChange={(open) => !open && setModuleDialog(null)}
          formationId={data.id}
          module={moduleDialog.module}
          onSaved={() => void formation.reload()}
        />
      )}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette formation ?</AlertDialogTitle>
            <AlertDialogDescription>
              Les modules, les inscriptions et la progression des entrepreneurs seront supprimés.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={busy}
              onClick={(event) => {
                event.preventDefault()
                void handleDelete()
              }}
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
