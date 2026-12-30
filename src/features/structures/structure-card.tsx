import { ArrowUpRightIcon, MapPinIcon, SparklesIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { PAYS_LABELS, type Structure } from '@/lib/api/types'
import { cn } from '@/lib/utils'

export const TYPOLOGY_FLAGS: Array<[keyof Structure, string]> = [
  ['est_incubateur', 'Incubateur'],
  ['est_accelerateur', 'Accélérateur'],
  ['est_structure_financement', 'Financement'],
  ['est_appui_technique', 'Appui technique'],
  ['est_recherche_innovation', 'Recherche & innovation'],
  ['est_plateforme_reseau', 'Réseau'],
]

export function splitStades(structure: Structure): string[] {
  return structure.stade
    .split(/[;|]/)
    .map((stade) => stade.trim())
    .filter(Boolean)
}

/** Note de complétude d'une fiche : sert à montrer d'abord les structures bien renseignées. */
export function completeness(structure: Structure): number {
  return (
    (structure.service ? 3 : 0) +
    Math.min(splitStades(structure).length, 3) +
    TYPOLOGY_FLAGS.filter(([key]) => Boolean(structure[key])).length +
    (structure.ville_siege ? 1 : 0) +
    (structure.public_cible ? 1 : 0)
  )
}

/**
 * Carte « structure d'accompagnement » du design system, utilisée partout
 * (landing, annuaire, recommandations). Toute la carte est cliquable grâce à un
 * lien étiré ; `actions` reste cliquable séparément (site web, e-mail…).
 */
export function StructureCard({
  structure,
  reasons,
  actions,
  className,
}: {
  structure: Structure
  /** Raisons de la recommandation (affichées en badges ambre). */
  reasons?: string[]
  actions?: ReactNode
  className?: string
}) {
  const typologies = TYPOLOGY_FLAGS.filter(([key]) => Boolean(structure[key])).map(([, label]) => label)
  const typology = typologies[0] ?? structure.typologie.split('|')[0]?.trim() ?? ''
  const place = structure.ville_siege || structure.region_departement || PAYS_LABELS[structure.pays]
  const stades = splitStades(structure)

  return (
    <article
      className={cn(
        'group relative flex h-full flex-col rounded-card border border-border bg-card p-5 shadow-e1 transition-[transform,box-shadow,border-color] duration-300 ease-soft hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-e2 has-[a:active]:scale-[0.98]',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        {typology ? (
          <span className="rounded-full border border-harvest-200 bg-harvest-100 px-2.5 py-0.5 text-xs font-semibold text-harvest-900">
            {typology}
          </span>
        ) : (
          <span />
        )}
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full border border-primary-200 bg-primary-50 text-primary-800 transition-[background-color,color,border-color,transform] duration-300 group-hover:rotate-[-8deg] group-hover:border-primary-700 group-hover:bg-primary-700 group-hover:text-white"
        >
          <ArrowUpRightIcon className="size-4" />
        </span>
      </div>

      <h3 className="mt-4 line-clamp-2 text-lg leading-[26px] font-semibold text-ink-strong">
        <Link
          to={`/structures/${structure.id}`}
          className="outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-2"
        >
          {structure.nom}
          {structure.acronyme && <span className="font-medium text-ink-muted"> · {structure.acronyme}</span>}
        </Link>
      </h3>
      <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink-muted">
        <MapPinIcon className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">
          {place}, {PAYS_LABELS[structure.pays]}
        </span>
      </p>

      {reasons && reasons.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Pourquoi cette structure">
          {reasons.map((reason) => (
            <li
              key={reason}
              className="inline-flex items-center gap-1 rounded-full border border-harvest-200 bg-harvest-50 px-2.5 py-0.5 text-xs font-medium text-harvest-900"
            >
              <SparklesIcon className="size-3" aria-hidden="true" />
              {reason}
            </li>
          ))}
        </ul>
      )}

      {structure.service && (
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink-muted">{structure.service}</p>
      )}

      <div className="mt-auto pt-4">
        {stades.length > 0 && (
          <div className="flex flex-wrap gap-1.5 border-t border-border pt-4">
            <span className="sr-only">Stades accompagnés :</span>
            {stades.slice(0, 3).map((stade) => (
              <span
                key={stade}
                className="rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-800"
              >
                {stade}
              </span>
            ))}
            {stades.length > 3 && (
              <span className="rounded-full border border-border bg-row px-2.5 py-0.5 text-xs font-semibold text-ink-body">
                +{stades.length - 3}
              </span>
            )}
          </div>
        )}
        {actions && (
          <div className="relative z-10 mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-3 text-sm">
            {actions}
          </div>
        )}
      </div>
    </article>
  )
}

export function StructureCardSkeleton() {
  return (
    <div className="flex h-56 flex-col gap-3 rounded-card border border-border bg-card p-5" aria-hidden="true">
      <div className="shimmer h-6 w-24 rounded-full" />
      <div className="shimmer mt-2 h-5 w-4/5 rounded-md" />
      <div className="shimmer h-4 w-1/2 rounded-md" />
      <div className="shimmer mt-auto h-4 w-full rounded-md" />
    </div>
  )
}
