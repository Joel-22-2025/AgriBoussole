import { FileTextIcon, ImageIcon, UploadCloudIcon, VideoIcon, XIcon } from 'lucide-react'
import { useEffect, useId, useMemo, useState, type DragEvent } from 'react'

import { cn } from '@/lib/utils'

import { MEDIA_RULES, checkFile, formatSize, type MediaKind } from './media-rules'

const ICONS = { IMAGE: ImageIcon, VIDEO: VideoIcon, PDF: FileTextIcon }
const NOUNS = { IMAGE: 'une image', VIDEO: 'une vidéo', PDF: 'un document PDF' }

/**
 * Zone de dépôt d'un fichier d'un type précis, avec contrôle du format et de la
 * taille avant envoi, et aperçu (image, vidéo lisible, nom du PDF).
 */
export function FileDrop({
  kind,
  file,
  onChange,
  currentUrl,
  error,
}: {
  kind: MediaKind
  file: File | null
  onChange: (file: File | null) => void
  /** Fichier déjà enregistré (modification). */
  currentUrl?: string | null
  error?: string | null
}) {
  const inputId = useId()
  const [localError, setLocalError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const rule = MEDIA_RULES[kind]
  const Icon = ICONS[kind]

  const preview = useMemo(() => (file && kind !== 'PDF' ? URL.createObjectURL(file) : null), [file, kind])
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  function accept(candidate: File | undefined | null) {
    if (!candidate) return
    const problem = checkFile(candidate, kind)
    setLocalError(problem)
    onChange(problem ? null : candidate)
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setDragging(false)
    accept(event.dataTransfer.files?.[0])
  }

  const message = localError || error

  return (
    <div className="flex flex-col gap-2">
      {file ? (
        <div className="overflow-hidden rounded-field ring-1 ring-border">
          {preview && kind === 'IMAGE' && <img src={preview} alt="Aperçu" className="max-h-64 w-full bg-row object-contain" />}
          {preview && kind === 'VIDEO' && (
            <video src={preview} controls playsInline className="max-h-64 w-full bg-black" aria-label="Aperçu de la vidéo" />
          )}
          <div className="flex items-center gap-3 bg-row px-3 py-2">
            <Icon className="size-4 shrink-0 text-deep" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-xs font-medium text-ink-strong">{file.name}</span>
            <span className="text-xs text-ink-muted">{formatSize(file.size)}</span>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="flex size-7 items-center justify-center rounded-md text-ink-muted hover:bg-card hover:text-destructive"
              aria-label="Retirer le fichier"
            >
              <XIcon className="size-4" />
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            'flex cursor-pointer flex-col items-center gap-2 rounded-field border-2 border-dashed px-4 py-7 text-center transition-colors',
            dragging ? 'border-brand bg-live' : message ? 'border-destructive/60 bg-row' : 'border-border bg-row hover:border-brand/50',
          )}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-card text-deep shadow-card">
            <UploadCloudIcon className="size-5" aria-hidden="true" />
          </span>
          <span className="text-sm font-medium text-ink-strong">
            Glissez {NOUNS[kind]} ici ou <span className="text-deep underline underline-offset-2">parcourez</span>
          </span>
          <span className="text-xs text-ink-muted">{rule.label}</span>
          {currentUrl && <span className="text-xs text-ink-muted">Un fichier est déjà enregistré : choisissez-en un autre pour le remplacer.</span>}
        </label>
      )}
      <input
        id={inputId}
        type="file"
        accept={rule.accept}
        className="sr-only"
        onChange={(event) => {
          accept(event.target.files?.[0])
          event.target.value = ''
        }}
      />
      {message && (
        <p className="text-xs font-medium text-destructive" role="alert">
          {message}
        </p>
      )}
    </div>
  )
}
