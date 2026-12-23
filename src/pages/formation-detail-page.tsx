import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  CircleIcon,
  DownloadIcon,
  LockIcon,
  PartyPopperIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ProgressBar, VideoBlock } from '@/features/formations/formation-ui'
import { getApiError } from '@/lib/api/errors'
import {
  enroll,
  fetchFormation,
  setModuleDone,
  unenroll,
  type ModuleFormation,
} from '@/lib/api/formations'
import { PAYS_LABELS } from '@/lib/api/types'
import { useAsync } from '@/lib/use-async'
import { cn, mediaUrl } from '@/lib/utils'

export function FormationDetailPage() {
  const { id = '' } = useParams()
  const { data, error, reload, setData } = useAsync(() => fetchFormation(id), [id])
  const [openModule, setOpenModule] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)

  if (error && !data) {
    return (
      <div className="content-container">
        <p className="rounded-field bg-row px-4 py-3 text-sm text-ink-body">{error}</p>
        <Button asChild variant="ghost" className="mt-3">
          <Link to="/formations">Retour aux formations</Link>
        </Button>
      </div>
    )
  }
  if (!data) {
    return (
      <div className="content-container" aria-hidden="true">
        <Skeleton className="h-48 rounded-card bg-row" />
        <Skeleton className="mt-5 h-64 rounded-card bg-row" />
      </div>
    )
  }

  const image = mediaUrl(data.image)
  const progression = data.progression

  async function handleEnroll() {
    setBusy(true)
    try {
      await enroll(data!.id)
      toast.success('Inscription confirmée : bonne formation !')
      const fresh = await reload()
      if (fresh?.modules[0]) setOpenModule(fresh.modules[0].id)
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }

  async function handleUnenroll() {
    if (!window.confirm('Se désinscrire ? Votre progression sera perdue.')) return
    setBusy(true)
    try {
      await unenroll(data!.id)
      toast.success('Vous êtes désinscrit de la formation.')
      setOpenModule(null)
      await reload()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setBusy(false)
    }
  }

  async function toggleDone(module: ModuleFormation) {
    try {
      const next = await setModuleDone(module.id, !module.termine)
      setData((current) =>
        current
          ? {
              ...current,
              progression: next,
              modules: current.modules.map((item) =>
                item.id === module.id ? { ...item, termine: !module.termine } : item,
              ),
            }
          : current,
      )
      if (!module.termine) {
        const index = data!.modules.findIndex((item) => item.id === module.id)
        const following = data!.modules[index + 1]
        if (following) setOpenModule(following.id)
        if (next.pourcentage === 100) toast.success('Félicitations, vous avez terminé la formation !')
      }
    } catch (cause) {
      toast.error(getApiError(cause).message)
    }
  }

  return (
    <div className="content-container">
      <Button asChild variant="ghost" size="sm" className="mb-3 -ml-2">
        <Link to="/formations">
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          Formations
        </Link>
      </Button>

      <section className="overflow-hidden rounded-card bg-card shadow-card ring-1 ring-border">
        {image && <img src={image} alt="" className="h-48 w-full object-cover" />}
        <div className="p-6">
          <p className="text-sm text-ink-muted">
            {data.saei_nom} · {PAYS_LABELS[data.saei_pays]}
          </p>
          <h1 className="mt-1 text-2xl leading-tight font-semibold text-ink-strong">{data.titre}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            {data.phase_cible_label && <Badge variant="secondary">{data.phase_cible_label}</Badge>}
            {data.filiere && <Badge variant="secondary">{data.filiere}</Badge>}
            {data.duree && <Badge variant="secondary">{data.duree}</Badge>}
            <Badge variant="secondary">
              {data.modules.length} module{data.modules.length > 1 ? 's' : ''}
            </Badge>
          </div>
          <p className="mt-4 text-sm whitespace-pre-line text-ink-body">{data.description}</p>
          {data.objectifs && (
            <div className="mt-4 rounded-field bg-row px-4 py-3">
              <p className="text-xs font-medium text-ink-muted uppercase">Objectifs</p>
              <p className="mt-1 text-sm whitespace-pre-line text-ink-body">{data.objectifs}</p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {data.est_inscrit ? (
              <>
                <div className="min-w-56 flex-1">
                  <ProgressBar value={progression?.pourcentage ?? 0} label="Ma progression" />
                </div>
                <Button variant="ghost" size="sm" onClick={() => void handleUnenroll()} disabled={busy}>
                  Se désinscrire
                </Button>
              </>
            ) : (
              <Button size="lg" onClick={() => void handleEnroll()} disabled={busy}>
                {busy ? 'Inscription…' : 'S’inscrire à la formation'}
              </Button>
            )}
          </div>
          {progression?.termine_le && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-field bg-live px-3 py-2 text-sm font-medium text-brand-hover">
              <PartyPopperIcon className="size-4" aria-hidden="true" />
              Formation terminée — bravo !
            </p>
          )}
        </div>
      </section>

      <section className="mt-5 rounded-card bg-card p-6 shadow-card ring-1 ring-border">
        <h2 className="text-lg font-semibold text-ink-strong">Programme</h2>
        {!data.est_inscrit && (
          <p className="mt-1 text-[13px] text-ink-muted">Inscrivez-vous pour accéder au contenu des modules.</p>
        )}
        <ol className="mt-4 flex flex-col gap-2">
          {data.modules.map((module, index) => {
            const open = data.est_inscrit && openModule === module.id
            const file = mediaUrl(module.fichier)
            return (
              <li key={module.id} className="overflow-hidden rounded-field ring-1 ring-border">
                <button
                  type="button"
                  disabled={!data.est_inscrit}
                  onClick={() => setOpenModule(open ? null : module.id)}
                  aria-expanded={open}
                  className={cn(
                    'flex w-full items-center gap-3 bg-row px-4 py-3 text-left',
                    data.est_inscrit && 'hover:bg-live',
                  )}
                >
                  {!data.est_inscrit ? (
                    <LockIcon className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                  ) : module.termine ? (
                    <CheckCircle2Icon className="size-5 shrink-0 text-brand" aria-label="Terminé" />
                  ) : (
                    <CircleIcon className="size-5 shrink-0 text-ink-muted" aria-label="À faire" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-ink-muted">Module {index + 1}</span>
                    <span className="block truncate font-medium text-ink-strong">{module.titre}</span>
                  </span>
                  {module.duree_minutes && (
                    <span className="text-xs whitespace-nowrap text-ink-muted">{module.duree_minutes} min</span>
                  )}
                </button>
                {open && (
                  <div className="flex flex-col gap-4 px-4 py-4">
                    {module.contenu && (
                      <p className="text-sm leading-relaxed whitespace-pre-line text-ink-body">{module.contenu}</p>
                    )}
                    {module.video_url && <VideoBlock url={module.video_url} />}
                    {file && (
                      <Button asChild variant="outline" size="sm" className="w-fit">
                        <a href={file} target="_blank" rel="noreferrer">
                          <DownloadIcon className="size-4" aria-hidden="true" />
                          Télécharger le support
                        </a>
                      </Button>
                    )}
                    <Button
                      className="w-fit"
                      variant={module.termine ? 'outline' : 'default'}
                      onClick={() => void toggleDone(module)}
                    >
                      <CheckCircle2Icon className="size-4" aria-hidden="true" />
                      {module.termine ? 'Marquer comme non terminé' : 'Marquer comme terminé'}
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
