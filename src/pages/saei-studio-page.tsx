import {
  DownloadIcon,
  ImageIcon,
  RotateCcwIcon,
  SendIcon,
  Trash2Icon,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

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
import { useAuth } from '@/features/auth/use-auth'
import { PageHeader } from '@/features/dashboard/components/page-header'
import {
  FORMATS,
  TEMPLATES,
  THEMES,
  canvasToBlob,
  cssToken,
  ensureFonts,
  renderDesign,
  slugify,
  themeSwatch,
  type FormatId,
  type StudioAssets,
  type StudioDesign,
  type TemplateId,
} from '@/features/studio/render'
import { createIndicateur } from '@/lib/api/engagement'
import { getApiError } from '@/lib/api/errors'
import type { SaeiProfile } from '@/lib/api/types'
import { cn, mediaUrl } from '@/lib/utils'

const fileClass =
  'w-full text-xs text-ink-muted file:mr-3 file:rounded-pill file:border-0 file:bg-row file:px-3 file:py-2 file:text-xs file:font-medium file:text-deep file:cursor-pointer'

/** Textes d'exemple affichés quand on choisit un modèle. */
const EXAMPLES: Record<TemplateId, Partial<StudioDesign>> = {
  annonce: {
    eyebrow: 'Appel à candidatures',
    titre: 'Programme d’incubation agri-agro 2027',
    texte: '12 mois d’accompagnement, de la structuration du projet à l’accès au financement.',
    cta: 'Candidatez avant le 31 mars',
  },
  chiffre: {
    eyebrow: 'Notre impact',
    chiffre: '120',
    titre: 'jeunes entrepreneurs accompagnés en 2026',
    texte: 'Dont 48 % de femmes, dans 9 filières agricoles.',
  },
  citation: {
    texte: 'Grâce à l’accompagnement, j’ai structuré ma coopérative et doublé nos ventes de manioc transformé.',
    auteur: 'Aïcha K.',
    role: 'Fondatrice d’une coopérative de transformation',
  },
  evenement: {
    eyebrow: 'Formation gratuite',
    titre: 'Atelier : vendre ses produits agricoles en ligne',
    date: 'Samedi 14 février 2027 · 9 h',
    lieu: 'Cotonou et en ligne',
    texte: 'Places limitées, inscription obligatoire.',
    cta: 'Inscrivez-vous sur AgriBoussole',
  },
}

function defaultDesign(profile: SaeiProfile | null): StudioDesign {
  return {
    template: 'annonce',
    format: 'carre',
    theme: 'profond',
    customBackground: cssToken('--green-deep') || '#2c5f4e',
    customAccent: cssToken('--green-accent') || '#22c55e',
    eyebrow: '',
    titre: '',
    texte: '',
    chiffre: '',
    auteur: '',
    role: '',
    date: '',
    lieu: '',
    cta: '',
    signature: profile?.nom_structure || profile?.nom_structure_demandee || '',
    contact: profile?.site_web || profile?.email_structure || profile?.telephone_structure || '',
    overlay: 0.72,
    ...EXAMPLES.annonce,
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Image illisible.'))
    image.src = src
  })
}

/**
 * Charge une image distante en passant par un blob : l'image ne « salit » pas
 * le canvas (sinon l'export PNG serait bloqué par le navigateur).
 */
async function loadRemoteImage(url: string): Promise<HTMLImageElement> {
  const response = await fetch(url, { mode: 'cors' })
  if (!response.ok) throw new Error('Logo indisponible.')
  return loadImage(URL.createObjectURL(await response.blob()))
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-card bg-card p-5 shadow-card ring-1 ring-border">
      <h2 className="mb-3 text-sm font-semibold text-ink-strong">{title}</h2>
      {children}
    </section>
  )
}

function TextField({
  id,
  label,
  value,
  onChange,
  multiline = false,
  placeholder,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  multiline?: boolean
  placeholder?: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-ink-muted">
        {label}
      </label>
      {multiline ? (
        <Textarea id={id} rows={3} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <Input id={id} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
      )}
    </div>
  )
}

/** Champs affichés pour chaque modèle. */
const TEMPLATE_FIELDS: Record<TemplateId, Array<{ key: keyof StudioDesign; label: string; multiline?: boolean }>> = {
  annonce: [
    { key: 'eyebrow', label: 'Accroche (bandeau)' },
    { key: 'titre', label: 'Titre', multiline: true },
    { key: 'texte', label: 'Texte', multiline: true },
    { key: 'cta', label: 'Appel à l’action' },
  ],
  chiffre: [
    { key: 'eyebrow', label: 'Accroche (bandeau)' },
    { key: 'chiffre', label: 'Chiffre clé' },
    { key: 'titre', label: 'Ce que mesure le chiffre', multiline: true },
    { key: 'texte', label: 'Précision', multiline: true },
  ],
  citation: [
    { key: 'texte', label: 'Citation', multiline: true },
    { key: 'auteur', label: 'Auteur' },
    { key: 'role', label: 'Fonction / projet' },
  ],
  evenement: [
    { key: 'eyebrow', label: 'Accroche (bandeau)' },
    { key: 'titre', label: 'Titre', multiline: true },
    { key: 'date', label: 'Date et heure' },
    { key: 'lieu', label: 'Lieu' },
    { key: 'texte', label: 'Informations', multiline: true },
    { key: 'cta', label: 'Appel à l’action' },
  ],
}

export function SaeiStudioPage() {
  const { state } = useAuth()
  const profile = (state.user?.role === 'SAEI' ? state.profile : null) as SaeiProfile | null
  const storageKey = `agriboussole.studio.${state.user?.id ?? 'anonyme'}`

  const [design, setDesign] = useState<StudioDesign>(() => {
    const base = defaultDesign(profile)
    try {
      const saved = localStorage.getItem(storageKey)
      return saved ? { ...base, ...(JSON.parse(saved) as Partial<StudioDesign>) } : base
    } catch {
      return base
    }
  })
  const [assets, setAssets] = useState<StudioAssets>({ background: null, logo: null })
  const [fontsReady, setFontsReady] = useState(false)
  const [publishOpen, setPublishOpen] = useState(false)
  const [publishTitle, setPublishTitle] = useState('')
  const [publishText, setPublishText] = useState('')
  const [publishing, setPublishing] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const set = <K extends keyof StudioDesign>(key: K, value: StudioDesign[K]) =>
    setDesign((current) => ({ ...current, [key]: value }))

  useEffect(() => {
    void ensureFonts().then(() => setFontsReady(true))
  }, [])

  // Logo de la structure chargé automatiquement quand il existe.
  const logoUrl = useMemo(() => mediaUrl(profile?.logo), [profile?.logo])
  useEffect(() => {
    if (!logoUrl) return
    let active = true
    loadRemoteImage(logoUrl)
      .then((logo) => active && setAssets((current) => (current.logo ? current : { ...current, logo })))
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [logoUrl])

  useEffect(() => {
    if (canvasRef.current) renderDesign(canvasRef.current, design, assets)
  }, [design, assets, fontsReady])

  // Sauvegarde automatique du brouillon (sans les images) sur cet appareil.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(design))
      } catch {
        // Stockage indisponible : le brouillon reste en mémoire.
      }
    }, 400)
    return () => window.clearTimeout(timer)
  }, [design, storageKey])

  function chooseTemplate(template: TemplateId) {
    setDesign((current) => ({ ...current, ...EXAMPLES[template], template }))
  }

  async function pickImage(kind: keyof StudioAssets, file: File | undefined) {
    if (!file) return
    try {
      const image = await loadImage(URL.createObjectURL(file))
      setAssets((current) => ({ ...current, [kind]: image }))
    } catch (cause) {
      toast.error(getApiError(cause).message)
    }
  }

  function reset() {
    setDesign(defaultDesign(profile))
    setAssets((current) => ({ ...current, background: null }))
    toast.success('Visuel réinitialisé.')
  }

  async function exportBlob(): Promise<Blob | null> {
    if (!canvasRef.current) return null
    try {
      return await canvasToBlob(canvasRef.current)
    } catch {
      toast.error('Export impossible : retirez le logo et importez-le depuis votre appareil.')
      return null
    }
  }

  async function download() {
    const blob = await exportBlob()
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${slugify(design.titre || design.texte)}-${design.format}.png`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  function openPublish() {
    setPublishTitle((design.titre || design.eyebrow || 'Nouvelle publication').slice(0, 200))
    setPublishText([design.texte, design.cta].filter(Boolean).join('\n'))
    setPublishOpen(true)
  }

  async function publish() {
    const blob = await exportBlob()
    if (!blob) return
    setPublishing(true)
    try {
      const payload = new FormData()
      payload.append('titre', publishTitle.trim() || 'Publication')
      payload.append('contenu', publishText)
      payload.append('type_media', 'IMAGE')
      payload.append('media', new File([blob], `${slugify(publishTitle)}.png`, { type: 'image/png' }))
      await createIndicateur(payload)
      toast.success('Visuel publié dans le fil des indicateurs.')
      setPublishOpen(false)
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setPublishing(false)
    }
  }

  const format = FORMATS[design.format]

  return (
    <div className="content-container">
      <PageHeader
        eyebrow="Espace SAEI"
        title="Studio de contenu"
        description="Créez des visuels aux couleurs de votre structure pour les réseaux sociaux, WhatsApp ou le fil AgriBoussole."
        actions={
          <Button variant="outline" onClick={reset}>
            <RotateCcwIcon className="size-4" aria-hidden="true" />
            Réinitialiser
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <Section title="1. Modèle">
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(TEMPLATES) as TemplateId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => chooseTemplate(id)}
                  aria-pressed={design.template === id}
                  className={cn(
                    'rounded-field px-3 py-2.5 text-left ring-1 transition',
                    design.template === id ? 'bg-live ring-brand' : 'bg-row ring-transparent hover:ring-border',
                  )}
                >
                  <span className="block text-sm font-medium text-ink-strong">{TEMPLATES[id].label}</span>
                  <span className="block text-xs text-ink-muted">{TEMPLATES[id].description}</span>
                </button>
              ))}
            </div>
          </Section>

          <Section title="2. Format">
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(FORMATS) as FormatId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => set('format', id)}
                  aria-pressed={design.format === id}
                  className={cn(
                    'rounded-field px-3 py-2.5 text-left ring-1 transition',
                    design.format === id ? 'bg-live ring-brand' : 'bg-row ring-transparent hover:ring-border',
                  )}
                >
                  <span className="block text-sm font-medium text-ink-strong">
                    {FORMATS[id].label}{' '}
                    <span className="text-xs font-normal text-ink-muted">
                      {FORMATS[id].width}×{FORMATS[id].height}
                    </span>
                  </span>
                  <span className="block text-xs text-ink-muted">{FORMATS[id].usage}</span>
                </button>
              ))}
            </div>
          </Section>

          <Section title="3. Textes">
            <div className="flex flex-col gap-3">
              {TEMPLATE_FIELDS[design.template].map((field) => (
                <TextField
                  key={`${design.template}-${field.key}`}
                  id={`studio-${field.key}`}
                  label={field.label}
                  multiline={field.multiline}
                  value={String(design[field.key])}
                  onChange={(value) => set(field.key, value as never)}
                />
              ))}
              <TextField id="studio-signature" label="Nom affiché (en-tête)" value={design.signature} onChange={(value) => set('signature', value)} />
              <TextField
                id="studio-contact"
                label="Contact (pied de page)"
                value={design.contact}
                onChange={(value) => set('contact', value)}
                placeholder="Site web, téléphone ou e-mail"
              />
            </div>
          </Section>

          <Section title="4. Couleurs et images">
            <div className="flex flex-wrap gap-2">
              {THEMES.map((theme) => {
                const swatch = themeSwatch(theme.id, design)
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => set('theme', theme.id)}
                    aria-pressed={design.theme === theme.id}
                    className={cn(
                      'flex items-center gap-2 rounded-pill py-1.5 pr-3 pl-1.5 text-xs font-medium ring-1 transition',
                      design.theme === theme.id ? 'bg-live text-ink-strong ring-brand' : 'bg-row text-ink-body ring-transparent',
                    )}
                  >
                    <span className="relative size-6 overflow-hidden rounded-full ring-1 ring-border" style={{ background: swatch.bg }} aria-hidden="true">
                      <span className="absolute right-0 bottom-0 size-3 rounded-tl-full" style={{ background: swatch.accent }} />
                    </span>
                    {theme.label}
                  </button>
                )
              })}
            </div>
            {design.theme === 'perso' && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                  <input type="color" value={design.customBackground} onChange={(event) => set('customBackground', event.target.value)} className="size-9 cursor-pointer rounded-field border border-border bg-field" />
                  Fond
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                  <input type="color" value={design.customAccent} onChange={(event) => set('customAccent', event.target.value)} className="size-9 cursor-pointer rounded-field border border-border bg-field" />
                  Accent
                </label>
              </div>
            )}

            <div className="mt-4 flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="studio-fond" className="text-xs font-medium text-ink-muted">
                  Photo de fond
                </label>
                <div className="flex items-center gap-2">
                  <input id="studio-fond" type="file" accept="image/*" className={fileClass} onChange={(event) => void pickImage('background', event.target.files?.[0])} />
                  {assets.background && (
                    <Button size="icon-sm" variant="ghost" onClick={() => setAssets((current) => ({ ...current, background: null }))} aria-label="Retirer la photo de fond">
                      <Trash2Icon className="size-4" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </div>
              {assets.background && (
                <div className="flex flex-col gap-1">
                  <label htmlFor="studio-voile" className="text-xs font-medium text-ink-muted">
                    Voile de couleur sur la photo ({Math.round(design.overlay * 100)} %)
                  </label>
                  <input
                    id="studio-voile"
                    type="range"
                    min={0}
                    max={0.95}
                    step={0.05}
                    value={design.overlay}
                    onChange={(event) => set('overlay', Number(event.target.value))}
                    className="accent-brand"
                  />
                </div>
              )}
              <div className="flex flex-col gap-1">
                <label htmlFor="studio-logo" className="text-xs font-medium text-ink-muted">
                  Logo {logoUrl ? '(celui de votre structure est utilisé par défaut)' : ''}
                </label>
                <div className="flex items-center gap-2">
                  <input id="studio-logo" type="file" accept="image/*" className={fileClass} onChange={(event) => void pickImage('logo', event.target.files?.[0])} />
                  {assets.logo && (
                    <Button size="icon-sm" variant="ghost" onClick={() => setAssets((current) => ({ ...current, logo: null }))} aria-label="Retirer le logo">
                      <Trash2Icon className="size-4" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Section>
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <section className="rounded-card bg-card p-5 shadow-card ring-1 ring-border">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink-strong">
                Aperçu · {format.label} {format.width}×{format.height}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => void download()}>
                  <DownloadIcon className="size-4" aria-hidden="true" />
                  Télécharger (PNG)
                </Button>
                <Button onClick={openPublish}>
                  <SendIcon className="size-4" aria-hidden="true" />
                  Publier dans le fil
                </Button>
              </div>
            </div>
            <div className="flex justify-center rounded-field bg-row p-3">
              <canvas
                ref={canvasRef}
                role="img"
                aria-label={`Aperçu du visuel : ${design.titre || design.texte}`}
                className="h-auto max-h-[70vh] w-auto max-w-full rounded-field shadow-card"
              />
            </div>
            <p className="mt-3 flex items-start gap-2 text-xs text-ink-muted">
              <ImageIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Votre brouillon est enregistré sur cet appareil. Les visuels publiés apparaissent dans{' '}
              <Link to="/saei/indicateurs" className="font-medium text-brand-hover underline underline-offset-2">
                Indicateurs
              </Link>
              , visibles par tous les entrepreneurs.
            </p>
          </section>
        </div>
      </div>

      <Dialog open={publishOpen} onOpenChange={setPublishOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Publier le visuel</DialogTitle>
            <DialogDescription>
              Le visuel sera publié dans le fil des indicateurs, avec un titre et une légende.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <TextField id="publish-titre" label="Titre *" value={publishTitle} onChange={setPublishTitle} />
            <TextField id="publish-texte" label="Légende" value={publishText} onChange={setPublishText} multiline />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={publishing}>
                Annuler
              </Button>
            </DialogClose>
            <Button onClick={() => void publish()} disabled={publishing || !publishTitle.trim()}>
              {publishing ? 'Publication…' : 'Publier'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
