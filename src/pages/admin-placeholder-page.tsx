import { ArrowRightIcon, ClockIcon, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button'

import { PageHeader } from '@/features/dashboard/components/page-header'

export function AdminPlaceholderPage({
  eyebrow = 'Administration',
  title,
  description,
  icon: Icon,
  note,
  cta,
  children,
}: {
  eyebrow?: string
  title: string
  description: string
  icon: LucideIcon
  note: string
  cta?: { to: string; label: string }
  children?: ReactNode
}) {
  return (
    <div className="content-container">
      <PageHeader eyebrow={eyebrow} title={title} description={description} />

      <section className="relative overflow-hidden rounded-card bg-card px-6 py-12 text-center shadow-card ring-1 ring-border">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-live/70 to-transparent"
          aria-hidden="true"
        />
        <div className="relative mx-auto mb-5 flex size-16 items-center justify-center rounded-card bg-deep text-ink-deep shadow-card">
          <Icon className="size-7" aria-hidden="true" />
        </div>
        <span className="relative inline-flex items-center gap-1.5 rounded-pill bg-live px-3 py-1 text-xs font-medium text-deep">
          <ClockIcon className="size-3.5" aria-hidden="true" />
          Bientôt disponible
        </span>
        <h2 className="relative mt-3 text-lg font-semibold text-ink-strong">Fonctionnalité en préparation</h2>
        <p className="relative mx-auto mt-1 max-w-xl text-sm text-ink-muted">{note}</p>
        {(cta || children) && (
          <div className="relative mt-6 flex flex-wrap justify-center gap-2">
            {cta && (
              <Link to={cta.to} className={`${buttonVariants({ size: 'sm' })} gap-1.5`}>
                {cta.label}
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
            )}
            {children}
          </div>
        )}
      </section>
    </div>
  )
}
