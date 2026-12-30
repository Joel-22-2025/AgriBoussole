import { ArrowRightIcon, CheckIcon, InfoIcon, MinusIcon } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'

import { getHomePath } from '@/components/layout/navigation'
import { useAuth } from '@/features/auth/use-auth'
import { PLANS, type Audience, type Plan } from '@/features/pricing/plans'
import { cn } from '@/lib/utils'

const number = new Intl.NumberFormat('fr-FR')

const AUDIENCES: { id: Audience; label: string }[] = [
  { id: 'entrepreneur', label: 'Entrepreneurs' },
  { id: 'saei', label: 'Structures (SAEI)' },
]

function PlanCard({ plan, current, signedIn, homePath }: { plan: Plan; current: boolean; signedIn: boolean; homePath: string }) {
  const dark = Boolean(plan.recommended)
  const paid = plan.price !== null

  const ctaClass = cn(
    'mt-8 inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-semibold transition-[background-color,transform] duration-200 active:scale-[0.98]',
    dark
      ? 'bg-harvest-500 text-harvest-950 hover:bg-harvest-400'
      : 'border-[1.5px] border-sage-300 bg-card text-ink-strong hover:border-primary-700 hover:bg-primary-50',
  )

  let cta = (
    <Link to={plan.cta.to} className={ctaClass}>
      {plan.cta.label}
      <ArrowRightIcon className="size-4" aria-hidden="true" />
    </Link>
  )
  if (signedIn) {
    cta = current ? (
      <Link to={homePath} className={ctaClass}>
        Votre formule actuelle
      </Link>
    ) : (
      <button type="button" disabled className={cn(ctaClass, 'cursor-not-allowed opacity-70 active:scale-100')}>
        Paiement bientôt disponible
      </button>
    )
  }

  return (
    <article
      aria-labelledby={`${plan.id}-name`}
      className={cn(
        'relative flex flex-col rounded-[24px] p-7 sm:p-8',
        dark
          ? 'bg-primary-950 text-white shadow-e4 ring-2 ring-harvest-500 lg:-my-3 lg:py-10'
          : 'bg-card text-ink-strong shadow-e1 ring-1 ring-border',
      )}
    >
      {plan.recommended && (
        <span className="absolute -top-3 left-7 rounded-full bg-harvest-500 px-3 py-1 text-xs font-bold text-harvest-950">
          Recommandée
        </span>
      )}

      <h2 id={`${plan.id}-name`} className={cn('text-xl font-bold', dark ? 'text-white' : 'text-ink-strong')}>
        {plan.name}
      </h2>
      <p className={cn('mt-2 min-h-12 text-sm leading-6', dark ? 'text-primary-100' : 'text-ink-muted')}>{plan.tagline}</p>

      <p className="mt-6 flex items-baseline gap-2">
        <span className="tabular text-[40px] leading-none font-bold tracking-tight">
          {paid ? number.format(plan.price ?? 0) : 'Gratuit'}
        </span>
        {paid && (
          <span className={cn('text-sm font-semibold', dark ? 'text-primary-200' : 'text-ink-muted')}>FCFA / mois</span>
        )}
      </p>

      <hr className={cn('my-7 border-t', dark ? 'border-white/15' : 'border-border')} />

      <ul className="flex flex-1 flex-col gap-3.5">
        {plan.features.map((feature) => (
          <li
            key={feature.label}
            className={cn(
              'flex items-start gap-3 text-sm leading-5',
              feature.included ? (dark ? 'text-white' : 'text-ink-strong') : dark ? 'text-white/45' : 'text-ink-muted',
            )}
          >
            {feature.included ? (
              <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-harvest-500 text-harvest-950">
                <CheckIcon className="size-3.5" strokeWidth={3} aria-hidden="true" />
              </span>
            ) : (
              <span className="mt-px flex size-5 shrink-0 items-center justify-center">
                <MinusIcon className="size-3.5" aria-hidden="true" />
              </span>
            )}
            <span>
              <span className="sr-only">{feature.included ? 'Inclus : ' : 'Non inclus : '}</span>
              {feature.label}
              {feature.soon && feature.included && (
                <span
                  className={cn(
                    'ml-2 inline-flex rounded-full px-2 py-0.5 align-middle text-[11px] font-semibold',
                    dark ? 'bg-white/10 text-harvest-300' : 'bg-harvest-100 text-harvest-800',
                  )}
                >
                  Bientôt
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>

      {cta}
    </article>
  )
}

export function PricingPage() {
  const { state } = useAuth()
  const role = state.status === 'authenticated' ? (state.user?.role ?? null) : null
  const [audience, setAudience] = useState<Audience>(role === 'SAEI' ? 'saei' : 'entrepreneur')
  const plans = PLANS[audience]
  const signedIn = role !== null
  const homePath = role ? getHomePath(role) : '/'
  // Un compte connecté utilise aujourd'hui la formule gratuite de son profil.
  const currentPlanId =
    role === 'ENTREPRENEUR' ? 'entrepreneur-gratuit' : role === 'SAEI' ? 'saei-visibilite' : null

  return (
    <div className="landing">
      <section className="mx-auto w-full max-w-[1200px] px-5 pt-14 pb-20 sm:px-8 sm:pt-20 sm:pb-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.12em] text-primary-700 uppercase">
            <span aria-hidden="true" className="h-0.5 w-6 rounded-full bg-harvest-500" />
            Tarifs
          </p>
          <h1 className="mt-4 text-[32px] leading-10 text-balance sm:text-[44px] sm:leading-[52px]">
            Une formule pour chaque étape de votre projet.
          </h1>
          <p className="mt-4 text-base leading-[26px] text-pretty text-ink-muted sm:text-lg sm:leading-7">
            L’essentiel reste gratuit. Les abonnements, en FCFA par mois, ajoutent des services à ceux qui veulent aller
            plus loin.
          </p>
        </div>

        <div className="mt-10 flex justify-center">
          <div role="tablist" aria-label="Choisir un profil" className="inline-flex rounded-xl bg-row p-1">
            {AUDIENCES.map((option) => {
              const selected = option.id === audience
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="formules"
                  onClick={() => setAudience(option.id)}
                  className={cn(
                    'rounded-[9px] px-5 py-2.5 text-sm transition-colors duration-200',
                    selected ? 'bg-primary-700 font-semibold text-white shadow-e1' : 'font-medium text-ink-body hover:text-ink-strong',
                  )}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>

        <div
          id="formules"
          role="tabpanel"
          key={audience}
          className={cn(
            'mx-auto mt-14 grid items-stretch gap-6',
            plans.length === 2 ? 'max-w-[820px] md:grid-cols-2' : 'max-w-[1100px] lg:grid-cols-3',
          )}
        >
          {plans.map((plan, index) => (
            <div key={plan.id} className="rise-in flex" style={{ '--step': index } as CSSProperties}>
              <div className="flex w-full flex-col [&>article]:flex-1">
                <PlanCard plan={plan} current={plan.id === currentPlanId} signedIn={signedIn} homePath={homePath} />
              </div>
            </div>
          ))}
        </div>

        <p className="mx-auto mt-12 flex max-w-2xl items-start gap-3 rounded-card bg-info-50 p-4 text-sm leading-6 text-info-900 ring-1 ring-info-100">
          <InfoIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            Phase de lancement : le paiement en ligne n’est pas encore activé. Les fonctionnalités déjà disponibles restent
            accessibles gratuitement ; celles marquées « Bientôt » arrivent prochainement.
          </span>
        </p>
      </section>
    </div>
  )
}
