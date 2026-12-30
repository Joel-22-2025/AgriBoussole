import {
  BookOpenIcon,
  ClockIcon,
  FileTextIcon,
  GraduationCapIcon,
  ImageIcon,
  LayersIcon,
  TypeIcon,
  UsersIcon,
  VideoIcon,
} from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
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
import { Textarea } from '@/components/ui/textarea'
import { getApiError } from '@/lib/api/errors'
import {
  createFormation,
  createModule,
  updateFormation,
  updateModule,
  type Formation,
  type ModuleFormation,
  type TypeContenu,
} from '@/lib/api/formations'
import { FileDrop } from '@/features/media/file-drop'
import { htmlToText } from '@/features/media/media-rules'
import { RichTextEditor } from '@/features/media/rich-text-editor'
import { PHASE_LABELS, type PhaseKey } from '@/lib/api/types'
import { cn, mediaUrl } from '@/lib/utils'

const selectClass =
  'h-10 w-full rounded-field border border-border bg-field px-3 text-sm text-ink-body focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/30 focus-visible:outline-none'
const fileClass =
  'w-full text-xs text-ink-muted file:mr-3 file:rounded-pill file:border-0 file:bg-row file:px-3 file:py-2 file:text-xs file:font-medium file:text-deep file:cursor-pointer'
const labelClass = 'text-xs font-medium text-ink-muted'

function FieldBlock({
  id,
  label,
  className,
  children,
}: {
  id: string
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
    </div>
  )
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  return (
    <div>
      {label && (
        <div className="mb-1 flex items-center justify-between text-xs text-ink-muted">
          <span>{label}</span>
          <span className="tabular font-medium text-ink-strong">{value} %</span>
        </div>
      )}
      <div
        className="h-2 overflow-hidden rounded-pill bg-row"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Progression'}
      >
        <div className="h-full rounded-pill bg-brand transition-[width]" style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

export function FormationCard({
  formation,
  to,
  showStatus = false,
}: {
  formation: Formation
  to: string
  showStatus?: boolean
}) {
  const image = mediaUrl(formation.image)
  return (
    <Link
      to={to}
      className="group flex flex-col overflow-hidden rounded-card bg-card shadow-card ring-1 ring-border transition hover:-translate-y-0.5 hover:ring-brand/50 focus-visible:ring-3 focus-visible:ring-brand/40 focus-visible:outline-none"
    >
      <div className="relative flex h-32 items-center justify-center bg-deep">
        {image ? (
          <img src={image} alt="" className="size-full object-cover" />
        ) : (
          <GraduationCapIcon className="size-10 text-ink-deep-muted" aria-hidden="true" />
        )}
        {showStatus && (
          <Badge
            className={cn(
              'absolute top-3 left-3 h-5 text-[11px]',
              formation.statut === 'PUBLIEE' ? 'bg-live text-brand-hover' : 'bg-warning/90 text-ink-strong',
            )}
          >
            {formation.statut === 'PUBLIEE' ? 'Publiée' : 'Brouillon'}
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="text-xs text-ink-muted">{formation.saei_nom}</p>
        <h3 className="leading-snug font-semibold text-ink-strong group-hover:text-brand-hover">
          {formation.titre}
        </h3>
        <p className="line-clamp-2 text-sm text-ink-body">{formation.description}</p>
        <div className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-2 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1">
            <LayersIcon className="size-3.5" aria-hidden="true" />
            {formation.modules_count} module{formation.modules_count > 1 ? 's' : ''}
          </span>
          {formation.duree && (
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="size-3.5" aria-hidden="true" />
              {formation.duree}
            </span>
          )}
          {showStatus && (
            <span className="inline-flex items-center gap-1">
              <UsersIcon className="size-3.5" aria-hidden="true" />
              {formation.inscrits_count} inscrit{formation.inscrits_count > 1 ? 's' : ''}
            </span>
          )}
          {formation.phase_cible_label && (
            <span className="inline-flex items-center gap-1">
              <BookOpenIcon className="size-3.5" aria-hidden="true" />
              {formation.phase_cible_label}
            </span>
          )}
        </div>
        {formation.progression && (
          <div className="pt-2">
            <ProgressBar value={formation.progression.pourcentage} label="Ma progression" />
          </div>
        )}
      </div>
    </Link>
  )
}

/** Dialogue de création ou de modification d'une formation (SAEI). */
export function FormationFormDialog({
  open,
  onOpenChange,
  formation,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  formation?: Formation
  onSaved: (formation: Formation) => void
}) {
  const [form, setForm] = useState(() => ({
    titre: formation?.titre ?? '',
    description: formation?.description ?? '',
    objectifs: formation?.objectifs ?? '',
    phase_cible: formation?.phase_cible ?? '',
    filiere: formation?.filiere ?? '',
    duree: formation?.duree ?? '',
  }))
  const [image, setImage] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }))

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      const payload = new FormData()
      Object.entries(form).forEach(([key, value]) => payload.append(key, value))
      if (image) payload.append('image', image)
      const saved = formation
        ? await updateFormation(formation.id, payload)
        : await createFormation(payload)
      toast.success(formation ? 'Formation mise à jour.' : 'Formation créée en brouillon.')
      onSaved(saved)
      onOpenChange(false)
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{formation ? 'Modifier la formation' : 'Nouvelle formation'}</DialogTitle>
          <DialogDescription>
            Décrivez le parcours ; vous ajouterez ensuite les modules (texte, vidéo, support).
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <FieldBlock id="formation-titre" label="Titre *" className="sm:col-span-2">
            <Input
              id="formation-titre"
              required
              maxLength={200}
              value={form.titre}
              onChange={(event) => set('titre', event.target.value)}
              placeholder="Ex. Maraîchage durable : de la parcelle au marché"
            />
          </FieldBlock>
          <FieldBlock id="formation-description" label="Description *" className="sm:col-span-2">
            <Textarea
              id="formation-description"
              required
              rows={3}
              value={form.description}
              onChange={(event) => set('description', event.target.value)}
              placeholder="À qui s’adresse la formation, ce qu’elle couvre…"
            />
          </FieldBlock>
          <FieldBlock id="formation-objectifs" label="Objectifs pédagogiques" className="sm:col-span-2">
            <Textarea
              id="formation-objectifs"
              rows={3}
              value={form.objectifs}
              onChange={(event) => set('objectifs', event.target.value)}
              placeholder="Un objectif par ligne"
            />
          </FieldBlock>
          <FieldBlock id="formation-phase" label="Phase de maturité visée">
            <select
              id="formation-phase"
              className={selectClass}
              value={form.phase_cible}
              onChange={(event) => set('phase_cible', event.target.value)}
            >
              <option value="">Toutes les phases</option>
              {(Object.keys(PHASE_LABELS) as PhaseKey[]).map((key) => (
                <option key={key} value={key}>
                  {PHASE_LABELS[key]}
                </option>
              ))}
            </select>
          </FieldBlock>
          <FieldBlock id="formation-filiere" label="Filière">
            <Input
              id="formation-filiere"
              maxLength={100}
              value={form.filiere}
              onChange={(event) => set('filiere', event.target.value)}
              placeholder="Ex. Maraîchage, transformation…"
            />
          </FieldBlock>
          <FieldBlock id="formation-duree" label="Durée estimée">
            <Input
              id="formation-duree"
              maxLength={60}
              value={form.duree}
              onChange={(event) => set('duree', event.target.value)}
              placeholder="Ex. 4 semaines, 6 heures"
            />
          </FieldBlock>
          <FieldBlock id="formation-image" label="Image de couverture">
            <input
              id="formation-image"
              type="file"
              accept="image/*"
              className={fileClass}
              onChange={(event) => setImage(event.target.files?.[0] ?? null)}
            />
          </FieldBlock>
          <DialogFooter className="sm:col-span-2">
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={saving}>
                Annuler
              </Button>
            </DialogClose>
            <Button type="submit" disabled={saving}>
              {saving ? 'Enregistrement…' : formation ? 'Enregistrer' : 'Créer la formation'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const CONTENT_TYPES: Array<{ value: TypeContenu; label: string; hint: string; icon: typeof FileTextIcon }> = [
  { value: 'TEXTE', label: 'Texte', hint: 'Leçon mise en forme', icon: TypeIcon },
  { value: 'PDF', label: 'PDF', hint: 'Document à lire', icon: FileTextIcon },
  { value: 'IMAGE', label: 'Image', hint: 'Fiche, schéma, affiche', icon: ImageIcon },
  { value: 'VIDEO', label: 'Vidéo', hint: 'Fichier ou lien', icon: VideoIcon },
]

/** Dialogue d'ajout ou de modification d'un module (un type de contenu par module). */
export function ModuleFormDialog({
  open,
  onOpenChange,
  formationId,
  module,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  formationId: number
  module?: ModuleFormation
  onSaved: () => void
}) {
  const [type, setType] = useState<TypeContenu>(module?.type_contenu ?? 'TEXTE')
  const [titre, setTitre] = useState(module?.titre ?? '')
  const [contenu, setContenu] = useState(module?.contenu ?? '')
  const [videoUrl, setVideoUrl] = useState(module?.video_url ?? '')
  const [videoSource, setVideoSource] = useState<'FICHIER' | 'LIEN'>(module?.video_url ? 'LIEN' : 'FICHIER')
  const [duree, setDuree] = useState(module?.duree_minutes ? String(module.duree_minutes) : '')
  const [fichier, setFichier] = useState<File | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const existingFile = module?.type_contenu === type ? mediaUrl(module?.fichier) : null

  function validate() {
    const next: Record<string, string> = {}
    if (!titre.trim()) next.titre = 'Donnez un titre au module.'
    if (type === 'TEXTE' && !htmlToText(contenu)) next.contenu = 'Rédigez le contenu du module.'
    if ((type === 'PDF' || type === 'IMAGE') && !fichier && !existingFile) next.fichier = 'Ajoutez le fichier du module.'
    if (type === 'VIDEO') {
      if (videoSource === 'LIEN' && !/^https?:\/\//.test(videoUrl.trim())) next.video_url = 'Collez un lien YouTube ou Vimeo valide.'
      if (videoSource === 'FICHIER' && !fichier && !existingFile) next.fichier = 'Ajoutez la vidéo du module.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const payload = new FormData()
      payload.append('titre', titre.trim())
      payload.append('type_contenu', type)
      // Pour un média, le champ texte sert de légende / consignes.
      payload.append('contenu', contenu)
      payload.append('video_url', type === 'VIDEO' && videoSource === 'LIEN' ? videoUrl.trim() : '')
      if (duree) payload.append('duree_minutes', duree)
      if (fichier && type !== 'TEXTE' && !(type === 'VIDEO' && videoSource === 'LIEN')) payload.append('fichier', fichier)
      if (module) await updateModule(module.id, payload)
      else await createModule(formationId, payload)
      toast.success(module ? 'Module mis à jour.' : 'Module ajouté.')
      onSaved()
      onOpenChange(false)
    } catch (cause) {
      const apiError = getApiError(cause)
      const fieldErrors = Object.fromEntries(
        Object.entries(apiError.fieldErrors ?? {}).map(([key, value]) => [key, value[0]]),
      )
      setErrors(fieldErrors)
      toast.error(apiError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{module ? 'Modifier le module' : 'Ajouter un module'}</DialogTitle>
          <DialogDescription>
            Choisissez le type de contenu. L’entrepreneur confirmera qu’il a lu ou visionné chaque module.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <fieldset>
            <legend className={labelClass}>Type de contenu</legend>
            <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CONTENT_TYPES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={type === option.value}
                  onClick={() => {
                    setType(option.value)
                    setFichier(null)
                    setErrors({})
                  }}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-field border px-2 py-3 text-center transition-colors',
                    type === option.value
                      ? 'border-brand bg-live text-deep ring-1 ring-brand'
                      : 'border-border bg-card text-ink-body hover:bg-row',
                  )}
                >
                  <option.icon className="size-5" aria-hidden="true" />
                  <span className="text-sm font-medium">{option.label}</span>
                  <span className="text-[11px] text-ink-muted">{option.hint}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
            <FieldBlock id="module-titre" label="Titre *">
              <Input
                id="module-titre"
                maxLength={200}
                value={titre}
                aria-invalid={Boolean(errors.titre) || undefined}
                onChange={(event) => setTitre(event.target.value)}
                placeholder="Ex. Préparer son sol et son compost"
              />
              {errors.titre && <span className="text-xs text-destructive">{errors.titre}</span>}
            </FieldBlock>
            <FieldBlock id="module-duree" label="Durée (min)">
              <Input id="module-duree" type="number" min={1} value={duree} onChange={(event) => setDuree(event.target.value)} />
            </FieldBlock>
          </div>

          {type === 'VIDEO' && (
            <div className="flex gap-2" role="group" aria-label="Source de la vidéo">
              {(['FICHIER', 'LIEN'] as const).map((source) => (
                <button
                  key={source}
                  type="button"
                  aria-pressed={videoSource === source}
                  onClick={() => setVideoSource(source)}
                  className={cn(
                    'rounded-pill border px-3 py-1.5 text-xs font-medium',
                    videoSource === source ? 'border-deep bg-deep text-ink-deep' : 'border-border bg-card text-ink-body',
                  )}
                >
                  {source === 'FICHIER' ? 'Téléverser un fichier' : 'Lien YouTube / Vimeo'}
                </button>
              ))}
            </div>
          )}

          {type !== 'TEXTE' && !(type === 'VIDEO' && videoSource === 'LIEN') && (
            <FieldBlock id="module-fichier" label="Fichier *">
              <FileDrop kind={type} file={fichier} onChange={setFichier} currentUrl={existingFile} error={errors.fichier} />
            </FieldBlock>
          )}

          {type === 'VIDEO' && videoSource === 'LIEN' && (
            <FieldBlock id="module-video" label="Lien de la vidéo *">
              <Input
                id="module-video"
                type="url"
                value={videoUrl}
                aria-invalid={Boolean(errors.video_url) || undefined}
                onChange={(event) => setVideoUrl(event.target.value)}
                placeholder="https://www.youtube.com/watch?v=…"
              />
              {errors.video_url && <span className="text-xs text-destructive">{errors.video_url}</span>}
            </FieldBlock>
          )}

          <FieldBlock id="module-contenu" label={type === 'TEXTE' ? 'Contenu de la leçon *' : 'Consignes ou résumé (facultatif)'}>
            <RichTextEditor
              id="module-contenu"
              value={contenu}
              onChange={setContenu}
              invalid={Boolean(errors.contenu)}
              placeholder={
                type === 'TEXTE'
                  ? 'Rédigez la leçon : notions clés, étapes, exercices…'
                  : 'Ex. Lisez le document puis notez les 3 points essentiels.'
              }
            />
            {errors.contenu && <span className="text-xs text-destructive">{errors.contenu}</span>}
          </FieldBlock>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={saving}>
                Annuler
              </Button>
            </DialogClose>
            <Button type="submit" disabled={saving}>
              {saving ? 'Envoi en cours…' : module ? 'Enregistrer' : 'Ajouter le module'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/** Intègre une vidéo YouTube ; affiche un simple lien pour les autres plateformes. */
export function VideoBlock({ url }: { url: string }) {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)
  if (match) {
    return (
      <div className="aspect-video overflow-hidden rounded-field bg-row">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${match[1]}`}
          title="Vidéo du module"
          className="size-full"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    )
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="text-sm font-medium text-brand-hover underline underline-offset-2"
    >
      Ouvrir la vidéo
    </a>
  )
}
