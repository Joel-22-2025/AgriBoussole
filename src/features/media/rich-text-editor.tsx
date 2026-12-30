import {
  BoldIcon,
  Heading2Icon,
  Heading3Icon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  QuoteIcon,
  RemoveFormattingIcon,
  UnderlineIcon,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useRef } from 'react'

import { cn } from '@/lib/utils'

import { sanitizeHtml } from './media-rules'

const ACTIONS: Array<{ label: string; icon: LucideIcon; run: () => void }> = [
  { label: 'Titre', icon: Heading2Icon, run: () => document.execCommand('formatBlock', false, 'h2') },
  { label: 'Sous-titre', icon: Heading3Icon, run: () => document.execCommand('formatBlock', false, 'h3') },
  { label: 'Gras', icon: BoldIcon, run: () => document.execCommand('bold') },
  { label: 'Italique', icon: ItalicIcon, run: () => document.execCommand('italic') },
  { label: 'Souligné', icon: UnderlineIcon, run: () => document.execCommand('underline') },
  { label: 'Liste à puces', icon: ListIcon, run: () => document.execCommand('insertUnorderedList') },
  { label: 'Liste numérotée', icon: ListOrderedIcon, run: () => document.execCommand('insertOrderedList') },
  { label: 'Citation', icon: QuoteIcon, run: () => document.execCommand('formatBlock', false, 'blockquote') },
  {
    label: 'Lien',
    icon: LinkIcon,
    run: () => {
      const url = window.prompt('Adresse du lien (https://…)')
      if (url && /^https?:\/\//i.test(url.trim())) document.execCommand('createLink', false, url.trim())
    },
  },
  {
    label: 'Effacer la mise en forme',
    icon: RemoveFormattingIcon,
    run: () => {
      document.execCommand('removeFormat')
      document.execCommand('formatBlock', false, 'p')
    },
  },
]

/**
 * Éditeur de texte mis en forme (titres, gras, listes, citations, liens).
 * Produit un HTML simple, nettoyé à chaque modification.
 */
export function RichTextEditor({
  id,
  value,
  onChange,
  placeholder,
  invalid,
}: {
  id?: string
  value: string
  onChange: (html: string) => void
  placeholder?: string
  invalid?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)

  // Initialise le contenu une seule fois (éviter de déplacer le curseur à chaque frappe).
  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = sanitizeHtml(value)
    document.execCommand('defaultParagraphSeparator', false, 'p')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const emit = () => onChange(sanitizeHtml(ref.current?.innerHTML ?? ''))

  return (
    <div
      className={cn(
        'overflow-hidden rounded-field border bg-field focus-within:border-brand focus-within:ring-3 focus-within:ring-brand/25',
        invalid ? 'border-destructive' : 'border-border',
      )}
    >
      <div className="flex flex-wrap gap-0.5 border-b border-border bg-row px-1.5 py-1" role="toolbar" aria-label="Mise en forme">
        {ACTIONS.map((action) => (
          <button
            key={action.label}
            type="button"
            title={action.label}
            aria-label={action.label}
            // mousedown + preventDefault : garde la sélection dans l'éditeur.
            onMouseDown={(event) => {
              event.preventDefault()
              ref.current?.focus()
              action.run()
              emit()
            }}
            className="flex size-8 items-center justify-center rounded-md text-ink-body transition-colors hover:bg-card hover:text-ink-strong"
          >
            <action.icon className="size-4" aria-hidden="true" />
          </button>
        ))}
      </div>
      <div
        id={id}
        ref={ref}
        role="textbox"
        aria-multiline="true"
        aria-invalid={invalid || undefined}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={emit}
        onBlur={emit}
        onPaste={(event) => {
          // Colle le texte sans les styles de Word / du web.
          event.preventDefault()
          const text = event.clipboardData.getData('text/plain')
          document.execCommand('insertText', false, text)
        }}
        className="rich-text rich-text-editor min-h-52 px-4 py-3 text-sm leading-relaxed text-ink-body outline-none"
      />
    </div>
  )
}
