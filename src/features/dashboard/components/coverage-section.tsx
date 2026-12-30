import { HandIcon } from 'lucide-react'
import { lazy, Suspense } from 'react'

import { CountryFlag } from '@/components/country-flag'
import { cn } from '@/lib/utils'
import type { CountryOverview } from '@/features/dashboard/dashboard-data'
import type { Pays } from '@/lib/api/types'

// Le globe (d3-geo + fond de carte mondial) est téléchargé à part, à la demande.
const GlobeCanvas = lazy(() => import('./globe-canvas'))

const number = new Intl.NumberFormat('fr-FR')

export function CoverageSection({
  rows,
  selected,
  onSelect,
}: {
  rows: CountryOverview[]
  selected: Pays | ''
  onSelect: (pays: Pays | '') => void
}) {
  const totals = rows.reduce(
    (sum, row) => ({
      structures: sum.structures + row.structures,
      saei: sum.saei + row.saeiActives,
      entrepreneurs: sum.entrepreneurs + row.entrepreneurs,
    }),
    { structures: 0, saei: 0, entrepreneurs: 0 },
  )
  const countries = rows.map((row) => row.code)
  const names = rows.map((row) => row.name)

  const stats = [
    { value: number.format(rows.length), label: 'Pays couverts', hint: names.join(', ') },
    { value: number.format(totals.structures), label: 'Structures référencées', hint: 'Fiches publiées dans l’annuaire' },
    { value: number.format(totals.saei), label: 'SAEI actives', hint: 'Comptes accrédités et validés' },
    { value: number.format(totals.entrepreneurs), label: 'Entrepreneurs', hint: 'Profils inscrits sur la plateforme' },
  ]

  const toggle = (pays: Pays) => onSelect(selected === pays ? '' : pays)

  return (
    <section
      aria-labelledby="couverture-titre"
      className="mt-5 overflow-hidden rounded-card bg-card p-6 shadow-card ring-1 ring-border sm:p-8"
    >
      <h2 id="couverture-titre" className="sr-only">
        Couverture géographique
      </h2>
      <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
        <figure className="flex min-w-0 flex-col items-center">
          <Suspense
            fallback={<div className="aspect-square w-full max-w-[460px] animate-pulse rounded-full bg-row" aria-hidden="true" />}
          >
            <GlobeCanvas
              countries={countries}
              focus={selected || null}
              onSelect={toggle}
              label={`Globe terrestre : ${names.join(', ')} sont mis en évidence.`}
            />
          </Suspense>
          <figcaption className="mt-3 flex items-center gap-2 text-xs text-ink-muted">
            <HandIcon className="size-3.5" aria-hidden="true" />
            Faites glisser le globe pour le faire tourner
          </figcaption>
        </figure>

        <div className="min-w-0">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 sm:gap-x-8">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col border-l-2 border-brand pl-4">
                <dt className="order-2 mt-3 text-sm font-semibold text-ink-strong">
                  {stat.label}
                  <span className="mt-0.5 block text-xs font-normal text-ink-muted">{stat.hint}</span>
                </dt>
                <dd className="tabular order-1 text-[32px] leading-none sm:text-[40px] font-bold tracking-tight text-ink-strong">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 border-t border-border pt-6">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-ink-muted">
              <li className="flex items-center gap-2">
                <span className="globe-tokens size-3 rounded-[3px] bg-[var(--globe-highlight)]" aria-hidden="true" />
                <span>
                  <b className="font-semibold text-ink-strong">Pays couverts</b> · {rows.length} pays
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="globe-tokens size-3 rounded-[3px] bg-[var(--globe-land)]" aria-hidden="true" />
                <span>
                  <b className="font-semibold text-ink-strong">Prochaines étapes</b> · reste du monde
                </span>
              </li>
            </ul>

            <p className="mt-6 text-[11px] font-semibold tracking-[0.12em] text-ink-muted uppercase">
              Les {rows.length} pays couverts
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {rows.map((row) => {
                const active = selected === row.code
                return (
                  <button
                    key={row.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggle(row.code)}
                    className={cn(
                      'inline-flex h-9 items-center gap-2 rounded-full border px-3 text-[13px] font-medium transition-[background-color,border-color,transform] active:scale-[0.98]',
                      active
                        ? 'border-brand bg-live text-accent-foreground'
                        : 'border-border bg-card text-ink-strong hover:border-brand/40 hover:bg-row',
                    )}
                  >
                    <CountryFlag pays={row.code} />
                    {row.name}
                    <span className="tabular text-xs text-ink-muted">{number.format(row.structures)}</span>
                  </button>
                )
              })}
            </div>
            <p className="mt-3 text-xs text-ink-muted">
              Cliquez sur un pays (ici ou sur le globe) pour filtrer le tableau de bord.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
