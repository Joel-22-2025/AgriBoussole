/** Formats acceptés : identiques aux contrôles du backend (engagement/medias.py). */
export type MediaKind = 'IMAGE' | 'VIDEO' | 'PDF'

const MO = 1024 * 1024

export const MEDIA_RULES: Record<MediaKind, { accept: string; extensions: string[]; max: number; label: string }> = {
  IMAGE: {
    accept: 'image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif',
    extensions: ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
    max: 10 * MO,
    label: 'JPG, PNG, WebP ou GIF — 10 Mo max.',
  },
  VIDEO: {
    accept: 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v',
    extensions: ['.mp4', '.webm', '.mov', '.m4v'],
    max: 80 * MO,
    label: 'MP4 (recommandé), WebM ou MOV — 80 Mo max.',
  },
  PDF: {
    accept: 'application/pdf,.pdf',
    extensions: ['.pdf'],
    max: 20 * MO,
    label: 'Document PDF — 20 Mo max.',
  },
}

function extensionOf(name: string) {
  const match = name.toLowerCase().match(/\.[a-z0-9]+$/)
  return match ? match[0] : ''
}

/** Message d'erreur si le fichier ne convient pas, `null` sinon. */
export function checkFile(file: File, kind: MediaKind): string | null {
  const rule = MEDIA_RULES[kind]
  if (!rule.extensions.includes(extensionOf(file.name))) {
    return `Format non accepté. Formats possibles : ${rule.label}`
  }
  if (file.size > rule.max) {
    return `Fichier trop lourd (${formatSize(file.size)}). Maximum : ${Math.round(rule.max / MO)} Mo.`
  }
  return null
}

/** Devine le type d'un fichier d'après son extension. */
export function kindOfFile(name: string): MediaKind | null {
  const extension = extensionOf(name)
  return (Object.keys(MEDIA_RULES) as MediaKind[]).find((kind) => MEDIA_RULES[kind].extensions.includes(extension)) ?? null
}

/** Devine le type d'une URL de média renvoyée par le backend (avec ou sans Cloudinary). */
export function kindOfUrl(url: string): MediaKind | null {
  const clean = url.split('?')[0].split('#')[0]
  return kindOfFile(clean) ?? (clean.includes('/video/upload/') ? 'VIDEO' : null)
}

export function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`
}

/** Identifie un lien YouTube ou Vimeo et renvoie l'URL d'intégration. */
export function embedUrl(url: string): string | null {
  const youtube = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}`
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`
  return null
}

// ---------------------------------------------------------------------------
// Texte mis en forme : nettoyage côté navigateur (double sécurité avec le backend)
// ---------------------------------------------------------------------------
const ALLOWED = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'H2', 'H3', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'A', 'HR'])

export function sanitizeHtml(html: string): string {
  if (!html) return ''
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html')
  const root = doc.body.firstElementChild as HTMLElement

  const clean = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const element = child as HTMLElement
        if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT'].includes(element.tagName)) {
          element.remove()
          continue
        }
        clean(element)
        if (!ALLOWED.has(element.tagName)) {
          // Balise non autorisée (div, span…) : on garde son contenu.
          if (element.tagName === 'DIV') element.append(doc.createElement('br'))
          element.replaceWith(...Array.from(element.childNodes))
          continue
        }
        const href = element.getAttribute('href')
        for (const attr of Array.from(element.attributes)) element.removeAttribute(attr.name)
        if (element.tagName === 'A' && href && /^(https?:|mailto:)/i.test(href)) {
          element.setAttribute('href', href)
          element.setAttribute('target', '_blank')
          element.setAttribute('rel', 'noopener noreferrer')
        }
      } else if (child.nodeType !== Node.TEXT_NODE) {
        child.remove()
      }
    }
  }
  clean(root)
  return root.innerHTML.trim()
}

/** Texte brut d'un contenu HTML (pour savoir s'il est vide). */
export function htmlToText(html: string) {
  return new DOMParser().parseFromString(html, 'text/html').body.textContent?.trim() ?? ''
}
