import { AlertTriangleIcon, ExternalLinkIcon, FileTextIcon, MaximizeIcon } from 'lucide-react'
import { useState } from 'react'

import { cn } from '@/lib/utils'

import { embedUrl, sanitizeHtml, type MediaKind } from './media-rules'

function MediaError({ url, label }: { url: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-field border border-dashed border-border bg-row px-4 py-8 text-center">
      <AlertTriangleIcon className="size-6 text-warning" aria-hidden="true" />
      <p className="text-sm font-medium text-ink-strong">{label} ne peut pas être lue ici.</p>
      <p className="max-w-sm text-xs text-ink-muted">
        Le fichier est peut-être indisponible ou dans un format non pris en charge par votre navigateur.
      </p>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 text-xs font-medium text-deep underline-offset-2 hover:underline"
      >
        Ouvrir le fichier
        <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
      </a>
    </div>
  )
}

/** Image affichée en entier (sans recadrage), cliquable pour l'ouvrir en grand. */
export function ImageView({ url, alt, className }: { url: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <MediaError url={url} label="Cette image" />
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={cn('group relative block overflow-hidden rounded-field bg-row', className)}
      title="Ouvrir l’image en grand"
    >
      <img
        src={url}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="mx-auto max-h-[520px] w-full object-contain"
      />
      <span className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100">
        <MaximizeIcon className="size-4" aria-hidden="true" />
      </span>
    </a>
  )
}

/** Lecteur vidéo natif : contrôles, lecture inline sur mobile, chargement progressif. */
export function VideoView({ url, title, className }: { url: string; title: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  const embed = embedUrl(url)
  if (embed) {
    return (
      <div className={cn('aspect-video overflow-hidden rounded-field bg-black', className)}>
        <iframe
          src={embed}
          title={title}
          className="size-full"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
        />
      </div>
    )
  }
  if (failed) return <MediaError url={url} label="Cette vidéo" />
  return (
    <div className={cn('overflow-hidden rounded-field bg-black', className)}>
      <video
        controls
        playsInline
        preload="metadata"
        className="mx-auto max-h-[520px] w-full"
        aria-label={title}
        onError={() => setFailed(true)}
      >
        {/* #t=0.1 : affiche la première image comme vignette sur iOS. */}
        <source src={url.includes('#') ? url : `${url}#t=0.1`} />
        Votre navigateur ne lit pas cette vidéo.{' '}
        <a href={url}>Télécharger la vidéo</a>.
      </video>
    </div>
  )
}

/** Document PDF lu dans la page, avec ouverture plein écran (indispensable sur mobile). */
export function PdfView({ url, title, className }: { url: string; title: string; className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-field ring-1 ring-border', className)}>
      <div className="flex items-center gap-2 border-b border-border bg-row px-3 py-2">
        <FileTextIcon className="size-4 text-deep" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-xs font-medium text-ink-strong">{title}</span>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-field px-2 py-1 text-xs font-medium text-deep hover:bg-live"
        >
          Ouvrir
          <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
        </a>
      </div>
      <object data={url} type="application/pdf" className="hidden h-[70vh] w-full bg-white sm:block" aria-label={title}>
        <p className="p-4 text-sm text-ink-muted">
          Aperçu indisponible : <a href={url} className="font-medium text-deep underline">ouvrir le PDF</a>.
        </p>
      </object>
      <p className="px-3 py-4 text-sm text-ink-muted sm:hidden">
        Touchez « Ouvrir » pour lire le document en plein écran.
      </p>
    </div>
  )
}

export function MediaView({ kind, url, title }: { kind: MediaKind; url: string; title: string }) {
  if (kind === 'IMAGE') return <ImageView url={url} alt={title} />
  if (kind === 'VIDEO') return <VideoView url={url} title={title} />
  return <PdfView url={url} title={title} />
}

/** Affiche un contenu HTML mis en forme, nettoyé. Le texte brut (ancien format) reste lisible. */
export function RichTextView({ html, className }: { html: string; className?: string }) {
  const isHtml = /<\/?(p|h2|h3|ul|ol|li|strong|em|br|blockquote|a)\b/i.test(html)
  if (!isHtml) {
    return <p className={cn('text-sm leading-relaxed whitespace-pre-line text-ink-body', className)}>{html}</p>
  }
  return (
    <div
      className={cn('rich-text text-sm leading-relaxed text-ink-body', className)}
      // Contenu nettoyé par sanitizeHtml (liste blanche) et par le backend.
      dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
    />
  )
}
