/**
 * Moteur de rendu du studio de contenu : dessine un visuel sur un <canvas>
 * à partir d'un modèle, d'un format et d'un thème. Aucune dépendance externe :
 * l'export PNG fonctionne hors ligne (PWA).
 */

export type TemplateId = 'annonce' | 'chiffre' | 'citation' | 'evenement'
export type FormatId = 'carre' | 'portrait' | 'story' | 'banniere'
export type ThemeId = 'profond' | 'clair' | 'nature' | 'recolte' | 'perso'

export interface StudioDesign {
  template: TemplateId
  format: FormatId
  theme: ThemeId
  /** Couleurs du thème « personnalisé » (choisies par la SAEI). */
  customBackground: string
  customAccent: string
  eyebrow: string
  titre: string
  texte: string
  chiffre: string
  auteur: string
  role: string
  date: string
  lieu: string
  cta: string
  signature: string
  contact: string
  overlay: number
}

export interface StudioAssets {
  background: HTMLImageElement | null
  logo: HTMLImageElement | null
}

export const FORMATS: Record<FormatId, { label: string; usage: string; width: number; height: number }> = {
  carre: { label: 'Carré', usage: 'Facebook, Instagram, WhatsApp', width: 1080, height: 1080 },
  portrait: { label: 'Portrait', usage: 'Fil Instagram / Facebook', width: 1080, height: 1350 },
  story: { label: 'Story', usage: 'Statut WhatsApp, stories', width: 1080, height: 1920 },
  banniere: { label: 'Bannière', usage: 'LinkedIn, Facebook, site web', width: 1200, height: 628 },
}

export const TEMPLATES: Record<TemplateId, { label: string; description: string }> = {
  annonce: { label: 'Annonce', description: 'Appel à candidatures, offre, actualité' },
  chiffre: { label: 'Chiffre clé', description: 'Mettre en avant un résultat' },
  citation: { label: 'Témoignage', description: 'Parole d’entrepreneur ou de partenaire' },
  evenement: { label: 'Événement', description: 'Formation, atelier, rencontre' },
}

interface Palette {
  bg1: string
  bg2: string
  accent: string
  onAccent: string
  text: string
  muted: string
}

/** Thèmes construits sur les jetons de la charte IIH (lus dans les variables CSS). */
const THEME_TOKENS: Record<Exclude<ThemeId, 'perso'>, { label: string } & Record<keyof Palette, string>> = {
  profond: {
    label: 'Vert profond',
    bg1: '--green-sidebar-top',
    bg2: '--green-deep',
    accent: '--green-accent',
    onAccent: '--green-on-accent',
    text: '--text-on-deep',
    muted: '--text-on-deep-muted',
  },
  clair: {
    label: 'Clair',
    bg1: '--bg-card',
    bg2: '--bg-live-pill',
    accent: '--chart-3',
    onAccent: '--text-on-deep',
    text: '--text-strong',
    muted: '--text-body',
  },
  nature: {
    label: 'Forêt',
    bg1: '--chart-5',
    bg2: '--chart-6',
    accent: '--green-icon-active',
    onAccent: '--green-on-icon-active',
    text: '--text-on-deep',
    muted: '--text-on-deep-muted',
  },
  recolte: {
    label: 'Récolte',
    bg1: '--green-deep',
    bg2: '--chart-5',
    accent: '--warning',
    onAccent: '--text-strong',
    text: '--text-on-deep',
    muted: '--text-on-deep-muted',
  },
}

export const THEMES: Array<{ id: ThemeId; label: string }> = [
  ...(Object.keys(THEME_TOKENS) as Array<Exclude<ThemeId, 'perso'>>).map((id) => ({
    id,
    label: THEME_TOKENS[id].label,
  })),
  { id: 'perso', label: 'Personnalisé' },
]

export function cssToken(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

/** Couleur du thème pour l'aperçu des pastilles dans l'interface. */
export function themeSwatch(id: ThemeId, design: StudioDesign): { bg: string; accent: string } {
  const palette = resolvePalette({ ...design, theme: id })
  return { bg: palette.bg2, accent: palette.accent }
}

function luminance(hex: string): number {
  const value = hex.replace('#', '')
  if (value.length < 6) return 0
  const [r, g, b] = [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function resolvePalette(design: StudioDesign): Palette {
  if (design.theme === 'perso') {
    const light = luminance(design.customBackground) > 0.6
    return {
      bg1: design.customBackground,
      bg2: design.customBackground,
      accent: design.customAccent,
      onAccent: luminance(design.customAccent) > 0.55 ? cssToken('--text-strong') : cssToken('--text-on-deep'),
      text: light ? cssToken('--text-strong') : cssToken('--text-on-deep'),
      muted: light ? cssToken('--text-body') : cssToken('--text-on-deep-muted'),
    }
  }
  const tokens = THEME_TOKENS[design.theme]
  return {
    bg1: cssToken(tokens.bg1),
    bg2: cssToken(tokens.bg2),
    accent: cssToken(tokens.accent),
    onAccent: cssToken(tokens.onAccent),
    text: cssToken(tokens.text),
    muted: cssToken(tokens.muted),
  }
}

const FONT = 'Poppins, system-ui, sans-serif'

export async function ensureFonts(): Promise<void> {
  if (!('fonts' in document)) return
  await Promise.all(
    ['400', '500', '600', '700'].map((weight) => document.fonts.load(`${weight} 32px Poppins`)),
  ).catch(() => undefined)
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = []
  for (const paragraph of text.split('\n')) {
    const words = paragraph.split(/\s+/).filter(Boolean)
    if (words.length === 0) {
      lines.push('')
      continue
    }
    let line = ''
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word
      if (ctx.measureText(candidate).width <= maxWidth || !line) {
        line = candidate
      } else {
        lines.push(line)
        line = word
      }
    }
    lines.push(line)
  }
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines)
    let last = kept[maxLines - 1]
    while (last && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1)
    kept[maxLines - 1] = `${last.trimEnd()}…`
    return kept
  }
  return lines
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, w: number, h: number) {
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight)
  const dw = image.naturalWidth * scale
  const dh = image.naturalHeight * scale
  ctx.drawImage(image, (w - dw) / 2, (h - dh) / 2, dw, dh)
}

/** Bloc de contenu mesuré avant d'être dessiné, pour centrer verticalement. */
interface Block {
  height: number
  draw: (y: number) => void
}

export function renderDesign(canvas: HTMLCanvasElement, design: StudioDesign, assets: StudioAssets): void {
  const { width: W, height: H } = FORMATS[design.format]
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const palette = resolvePalette(design)
  const unit = Math.min(W, H) / 1080
  const landscape = W > H
  const pad = Math.round(Math.min(W, H) * 0.08)
  const contentWidth = landscape ? W * 0.62 : W - pad * 2

  // Fond : dégradé du thème, image éventuelle et voile pour la lisibilité.
  const gradient = ctx.createLinearGradient(0, 0, W, H)
  gradient.addColorStop(0, palette.bg1)
  gradient.addColorStop(1, palette.bg2)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, W, H)
  if (assets.background) {
    drawCover(ctx, assets.background, W, H)
    ctx.globalAlpha = design.overlay
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, W, H)
    ctx.globalAlpha = 1
  }

  // Décor : cercles d'accent discrets.
  ctx.globalAlpha = 0.14
  ctx.fillStyle = palette.accent
  ctx.beginPath()
  ctx.arc(W - pad * 0.6, pad * 0.6, Math.min(W, H) * 0.32, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 0.08
  ctx.beginPath()
  ctx.arc(pad * 0.4, H - pad * 0.2, Math.min(W, H) * 0.22, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1

  ctx.textBaseline = 'top'

  // En-tête : logo et nom de la structure.
  let headerBottom = pad
  const logoSize = 92 * unit
  let nameX = pad
  if (assets.logo) {
    const ratio = assets.logo.naturalWidth / assets.logo.naturalHeight || 1
    const lw = Math.min(logoSize * ratio, logoSize * 2.4)
    const lh = lw / ratio
    roundRect(ctx, pad - 10 * unit, pad - 10 * unit, lw + 20 * unit, lh + 20 * unit, 16 * unit)
    ctx.fillStyle = cssToken('--bg-card')
    ctx.fill()
    ctx.drawImage(assets.logo, pad, pad, lw, lh)
    nameX = pad + lw + 34 * unit
    headerBottom = pad + lh + 10 * unit
  }
  if (design.signature) {
    ctx.fillStyle = palette.text
    ctx.font = `600 ${30 * unit}px ${FONT}`
    const name = wrapText(ctx, design.signature, W - nameX - pad, 1)[0]
    const nameY = assets.logo ? pad + logoSize / 2 - 18 * unit : pad
    ctx.fillText(name, nameX, nameY)
    headerBottom = Math.max(headerBottom, nameY + 40 * unit)
  }

  // Pied : contact et mention AgriBoussole.
  const footerHeight = 60 * unit
  const footerTop = H - pad - footerHeight
  ctx.globalAlpha = 0.35
  ctx.fillStyle = palette.text
  ctx.fillRect(pad, footerTop, W - pad * 2, Math.max(1, 2 * unit))
  ctx.globalAlpha = 1
  ctx.font = `500 ${26 * unit}px ${FONT}`
  ctx.fillStyle = palette.muted
  if (design.contact) {
    ctx.fillText(wrapText(ctx, design.contact, W * 0.6, 1)[0], pad, footerTop + 22 * unit)
  }
  ctx.textAlign = 'right'
  ctx.font = `600 ${24 * unit}px ${FONT}`
  ctx.fillText('AgriBoussole', W - pad, footerTop + 24 * unit)
  ctx.textAlign = 'left'

  // Contenu principal selon le modèle.
  const blocks: Block[] = []
  const gap = 34 * unit

  const textBlock = (text: string, size: number, weight: number, color: string, maxLines: number, lineHeight = 1.25) => {
    if (!text.trim()) return
    ctx.font = `${weight} ${size}px ${FONT}`
    const lines = wrapText(ctx, text, contentWidth, maxLines)
    const lh = size * lineHeight
    blocks.push({
      height: lines.length * lh,
      draw: (y) => {
        ctx.font = `${weight} ${size}px ${FONT}`
        ctx.fillStyle = color
        lines.forEach((line, index) => ctx.fillText(line, pad, y + index * lh))
      },
    })
  }

  const pill = (text: string, size: number, filled: boolean) => {
    if (!text.trim()) return
    ctx.font = `700 ${size}px ${FONT}`
    const label = wrapText(ctx, filled ? text : text.toUpperCase(), contentWidth - size * 2, 1)[0]
    const width = ctx.measureText(label).width + size * 1.6
    const height = size * 2.1
    blocks.push({
      height,
      draw: (y) => {
        roundRect(ctx, pad, y, width, height, height / 2)
        ctx.fillStyle = palette.accent
        ctx.globalAlpha = filled ? 1 : 0.95
        ctx.fill()
        ctx.globalAlpha = 1
        ctx.fillStyle = palette.onAccent
        ctx.font = `700 ${size}px ${FONT}`
        ctx.fillText(label, pad + size * 0.8, y + size * 0.55)
      },
    })
  }

  const detailRow = (label: string, value: string) => {
    if (!value.trim()) return
    const size = 34 * unit
    ctx.font = `500 ${size}px ${FONT}`
    const line = wrapText(ctx, value, contentWidth - 60 * unit, 1)[0]
    blocks.push({
      height: size * 2,
      draw: (y) => {
        ctx.fillStyle = palette.accent
        ctx.fillRect(pad, y, 12 * unit, size * 1.95)
        ctx.font = `600 ${size * 0.6}px ${FONT}`
        ctx.fillStyle = palette.muted
        ctx.fillText(label.toUpperCase(), pad + 32 * unit, y)
        ctx.font = `500 ${size}px ${FONT}`
        ctx.fillStyle = palette.text
        ctx.fillText(line, pad + 32 * unit, y + size * 0.85)
      },
    })
  }

  const titleSize = (landscape ? 64 : design.format === 'story' ? 86 : 78) * unit
  const bodySize = (landscape ? 30 : 36) * unit

  switch (design.template) {
    case 'annonce':
      pill(design.eyebrow, 26 * unit, false)
      textBlock(design.titre, titleSize, 700, palette.text, landscape ? 3 : 4, 1.12)
      textBlock(design.texte, bodySize, 400, palette.muted, landscape ? 3 : 6, 1.4)
      pill(design.cta, 30 * unit, true)
      break
    case 'chiffre':
      pill(design.eyebrow, 26 * unit, false)
      textBlock(design.chiffre, (landscape ? 150 : 230) * unit, 700, palette.accent, 1, 1.05)
      textBlock(design.titre, (landscape ? 48 : 56) * unit, 600, palette.text, 3, 1.15)
      textBlock(design.texte, bodySize, 400, palette.muted, landscape ? 2 : 5, 1.4)
      break
    case 'citation':
      textBlock('“', (landscape ? 140 : 200) * unit, 700, palette.accent, 1, 0.75)
      textBlock(design.texte, (landscape ? 42 : 52) * unit, 500, palette.text, landscape ? 4 : 8, 1.3)
      textBlock(design.auteur, 36 * unit, 700, palette.accent, 1)
      textBlock(design.role, 28 * unit, 400, palette.muted, 2)
      break
    case 'evenement':
      pill(design.eyebrow, 26 * unit, false)
      textBlock(design.titre, titleSize, 700, palette.text, landscape ? 3 : 4, 1.12)
      detailRow('Date', design.date)
      detailRow('Lieu', design.lieu)
      textBlock(design.texte, bodySize * 0.9, 400, palette.muted, landscape ? 2 : 4, 1.4)
      pill(design.cta, 30 * unit, true)
      break
  }

  const total = blocks.reduce((sum, block) => sum + block.height, 0) + gap * Math.max(0, blocks.length - 1)
  const top = headerBottom + gap
  const available = footerTop - gap - top
  let y = top + Math.max(0, (available - total) / 2)
  for (const block of blocks) {
    block.draw(y)
    y += block.height + gap
  }
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Export impossible.'))), 'image/png')
    } catch (error) {
      reject(error)
    }
  })
}

export function slugify(value: string): string {
  return (
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 50) || 'visuel'
  )
}
