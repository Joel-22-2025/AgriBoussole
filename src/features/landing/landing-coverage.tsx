import { HandIcon } from 'lucide-react'
import { lazy, Suspense } from 'react'

import { PAYS_LABELS, type Pays } from '@/lib/api/types'

import { CountUp } from './motion'
import { LANDING_COUNTRIES } from './use-landing-structures'

// Le globe (d3-geo + fond de carte mondial) est un chunk séparé, chargé à la demande.
const GlobeCanvas = lazy(() => import('@/features/dashboard/components/globe-canvas'))

const NAMES = LANDING_COUNTRIES.map((code) => PAYS_LABELS[code]).join(', ')

/** Chiffres clés de la couverture, barre ambrée verticale comme sur le tableau de bord. */
export function CoverageStats({ total }: { total: number | null }) {
  const stats = [
    { value: <CountUp value={LANDING_COUNTRIES.length} />, label: 'Pays couverts', hint: NAMES },
    {
      value: total !== null ? <CountUp value={total} /> : <span className="text-ink-muted">—</span>,
      label: 'Structures référencées',
      hint: 'Fiches vérifiées dans l’annuaire',
    },
    { value: <CountUp value={7} />, label: 'Phases de maturité', hint: 'Votre phase en 7 questions' },
    { value: '100 %', label: 'Gratuit', hint: 'Pour les entrepreneurs' },
  ]

  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-8 sm:gap-x-8">
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col border-l-2 border-harvest-500 pl-4">
          <dt className="order-2 mt-3 text-sm font-semibold text-ink-strong">
            {stat.label}
            <span className="mt-0.5 block text-xs font-normal text-ink-muted">{stat.hint}</span>
          </dt>
          <dd className="tabular order-1 text-[32px] leading-none font-bold tracking-tight text-ink-strong sm:text-[40px]">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Globe tournant : les pays couverts en or, un clic sur l'un d'eux change l'annuaire affiché. */
export function LandingGlobe({ focus, onSelect }: { focus: Pays | null; onSelect: (pays: Pays) => void }) {
  return (
    <figure className="flex min-w-0 flex-col items-center">
      <Suspense
        fallback={<div className="aspect-square w-full max-w-[460px] animate-pulse rounded-full bg-row" aria-hidden="true" />}
      >
        <GlobeCanvas
          countries={LANDING_COUNTRIES}
          focus={focus}
          onSelect={onSelect}
          label={`Globe terrestre : ${NAMES} sont mis en évidence. Cliquez sur un pays pour afficher ses structures.`}
        />
      </Suspense>
      <figcaption className="mt-3 flex items-center gap-2 text-xs text-ink-muted">
        <HandIcon className="size-3.5" aria-hidden="true" />
        Faites glisser le globe, ou cliquez sur un pays
      </figcaption>
    </figure>
  )
}
