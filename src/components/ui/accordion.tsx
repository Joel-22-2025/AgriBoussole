import { ChevronDownIcon } from 'lucide-react'
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

export interface AccordionItem {
  id: string
  question: string
  answer: ReactNode
}

interface AccordionProps {
  items: AccordionItem[]
  /** Autorise plusieurs réponses ouvertes en même temps (une seule par défaut). */
  multiple?: boolean
  defaultOpen?: string[]
  className?: string
}

/**
 * Accordéon accessible (motif WAI-ARIA) : bouton `aria-expanded` relié à une
 * région, navigation ↑ ↓ Début Fin entre les questions, séparateur fin entre
 * chaque item. L'ouverture anime `grid-template-rows` (0fr → 1fr) ; la règle
 * globale `prefers-reduced-motion` réduit la transition à néant.
 */
export function Accordion({ items, multiple = false, defaultOpen = [], className }: AccordionProps) {
  const baseId = useId()
  const [open, setOpen] = useState<string[]>(defaultOpen)
  const buttons = useRef<Array<HTMLButtonElement | null>>([])

  function toggle(id: string) {
    setOpen((current) => {
      if (current.includes(id)) return current.filter((value) => value !== id)
      return multiple ? [...current, id] : [id]
    })
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = items.length - 1
    const target =
      event.key === 'ArrowDown'
        ? index === last ? 0 : index + 1
        : event.key === 'ArrowUp'
          ? index === 0 ? last : index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null
    if (target === null) return
    event.preventDefault()
    buttons.current[target]?.focus()
  }

  return (
    <div className={cn('divide-y divide-border border-y border-border', className)}>
      {items.map((item, index) => {
        const expanded = open.includes(item.id)
        const buttonId = `${baseId}-q-${item.id}`
        const panelId = `${baseId}-a-${item.id}`
        return (
          <div key={item.id}>
            <h3 className="m-0">
              <button
                ref={(node) => {
                  buttons.current[index] = node
                }}
                id={buttonId}
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className="group flex w-full items-start justify-between gap-6 py-5 text-left text-base leading-6 font-semibold text-ink-strong transition-colors hover:text-primary-700"
              >
                <span>{item.question}</span>
                <span
                  className={cn(
                    'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-border text-ink-muted transition-[transform,background-color,border-color,color] duration-300 ease-soft',
                    expanded
                      ? 'rotate-180 border-primary-800 bg-primary-800 text-white'
                      : 'group-hover:border-primary-700 group-hover:text-primary-700',
                  )}
                  aria-hidden="true"
                >
                  <ChevronDownIcon className="size-4" />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!expanded}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-300 ease-soft',
                expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
              )}
            >
              <div className="overflow-hidden">
                <div className="max-w-2xl pb-6 text-[15px] leading-relaxed text-ink-muted">{item.answer}</div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
