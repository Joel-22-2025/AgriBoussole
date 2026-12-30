import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { Skeleton } from '@/components/ui/skeleton'
import type { StatusStyle } from '@/features/dashboard/saei-status'
import { cn } from '@/lib/utils'

/** Carte de section : titre, sous-titre, action à droite et contenu. */
export function SectionCard({
  title,
  description,
  icon: Icon,
  action,
  className,
  bodyClassName,
  children,
}: {
  title: string
  description?: string
  icon?: LucideIcon
  action?: ReactNode
  className?: string
  bodyClassName?: string
  children: ReactNode
}) {
  return (
    <section className={cn('flex min-w-0 flex-col rounded-card bg-card shadow-card ring-1 ring-border', className)}>
      <header className="flex items-start gap-3 px-5 pt-5 sm:px-6">
        {Icon && (
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-field bg-live text-deep">
            <Icon className="size-4" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="text-base leading-snug font-semibold text-ink-strong">{title}</h2>
          {description && <p className="mt-0.5 text-[13px] leading-[1.45] text-ink-muted">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </header>
      <div className={cn('flex-1 px-5 pt-4 pb-5 sm:px-6 sm:pb-6', bodyClassName)}>{children}</div>
    </section>
  )
}

/** Tuile KPI : icône, valeur, libellé et indication secondaire. */
export function KpiTile({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'light',
  progress,
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon: LucideIcon
  tone?: 'light' | 'deep'
  /** Valeur entre 0 et 1 affichée sous forme de jauge. */
  progress?: number
}) {
  const deep = tone === 'deep'
  return (
    <article
      className={cn(
        'flex flex-col gap-3 rounded-card p-5 shadow-card',
        deep ? 'bg-deep text-ink-deep' : 'bg-card ring-1 ring-border',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={cn('text-xs font-medium tracking-[0.04em] uppercase', deep ? 'text-ink-deep-muted' : 'text-ink-muted')}>
          {label}
        </p>
        <span
          className={cn(
            'flex size-9 items-center justify-center rounded-field',
            deep ? 'bg-white/12 text-ink-deep' : 'bg-live text-deep',
          )}
          aria-hidden="true"
        >
          <Icon className="size-[18px]" />
        </span>
      </div>
      <p className={cn('tabular text-[28px] leading-none font-bold', !deep && 'text-ink-strong')}>{value}</p>
      {progress !== undefined && (
        <div className={cn('h-1.5 overflow-hidden rounded-pill', deep ? 'bg-white/15' : 'bg-row')}>
          <div
            className={cn('h-full rounded-pill transition-[width] duration-700', deep ? 'bg-badge-high' : 'bg-brand')}
            style={{ width: `${Math.round(Math.min(1, Math.max(0, progress)) * 100)}%` }}
          />
        </div>
      )}
      {hint && <p className={cn('text-xs', deep ? 'text-ink-deep-muted' : 'text-ink-muted')}>{hint}</p>}
    </article>
  )
}

export function KpiTileSkeleton() {
  return <Skeleton className="h-[138px] rounded-card" />
}

/** Pastille de statut : point coloré + libellé lisible. */
export function StatusPill({ status, className }: { status: StatusStyle; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill bg-row px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-ink-body',
        className,
      )}
    >
      <span className="size-1.5 rounded-full" style={{ background: status.color }} aria-hidden="true" />
      {status.label}
    </span>
  )
}

/** État vide homogène pour toutes les listes du dashboard. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-field border border-dashed border-border bg-row/60 px-6 py-8 text-center',
        className,
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-card text-ink-muted shadow-card">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <p className="mt-3 text-sm font-medium text-ink-strong">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs text-ink-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/** Avatar à initiale ou photo. */
export function InitialAvatar({ name, src, className }: { name: string; src?: string | null; className?: string }) {
  return (
    <span
      className={cn(
        'flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-live text-xs font-semibold text-deep',
        className,
      )}
      aria-hidden="true"
    >
      {src ? <img src={src} alt="" className="size-full object-cover" /> : (name.trim().charAt(0) || '?').toUpperCase()}
    </span>
  )
}
