import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  SproutIcon,
} from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { Accordion } from '@/components/ui/accordion'
import { getHomePath } from '@/components/layout/navigation'
import { useAuth } from '@/features/auth/use-auth'
import {
  FAQ,
  IMAGES,
  NEEDS,
  STEPS,
} from '@/features/landing/content'
import { CoverageStats, LandingGlobe } from '@/features/landing/landing-coverage'
import { CountUp, Reveal } from '@/features/landing/motion'
import { totalStructures, useLandingStructures } from '@/features/landing/use-landing-structures'
import type { Pays } from '@/lib/api/types'
import { cn } from '@/lib/utils'

const container = 'mx-auto w-full max-w-[1200px] px-5 sm:px-8'

/* Boutons « grandes actions » du design system : 52 px, rayon 12 px, Poppins SemiBold 15 px. */
const buttonPrimary =
  'inline-flex h-[52px] items-center justify-center gap-2 rounded-xl bg-primary-700 px-6 text-[15px] font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-primary-800 active:scale-[0.98] active:bg-primary-900'
const buttonGhost =
  'inline-flex h-[52px] items-center justify-center gap-2 rounded-xl border-[1.5px] border-primary-700 bg-card px-6 text-[15px] font-semibold text-primary-700 transition-[background-color,transform] duration-200 hover:bg-primary-50 active:scale-[0.98] active:bg-primary-100'

/** Décalage séquentiel de l'animation d'entrée du hero. */
const step = (index: number) => ({ '--step': index }) as CSSProperties

function Eyebrow({ children, tone = 'brand' }: { children: ReactNode; tone?: 'brand' | 'light' }) {
  return (
    <p
      className={cn(
        'flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase',
        tone === 'brand' ? 'text-primary-700' : 'text-primary-100',
      )}
    >
      <span aria-hidden="true" className={cn('h-0.5 w-6 rounded-full', tone === 'brand' ? 'bg-harvest-500' : 'bg-harvest-400')} />
      {children}
    </p>
  )
}

function SectionHeading({
  eyebrow,
  title,
  description,
  className,
}: {
  eyebrow: string
  title: string
  description?: string
  className?: string
}) {
  return (
    <Reveal className={cn('max-w-2xl', className)}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-4 text-[28px] leading-9 text-balance sm:text-[32px] sm:leading-10 lg:text-[40px] lg:leading-[48px]">{title}</h2>
      {description && <p className="mt-4 text-base leading-[26px] text-pretty text-ink-muted sm:text-lg sm:leading-7">{description}</p>}
    </Reveal>
  )
}

export function HomePage() {
  const { state } = useAuth()
  const isAuthenticated = state.status === 'authenticated' && Boolean(state.user)
  const role = state.user?.role ?? null
  const structures = useLandingStructures()
  const total = totalStructures(structures.data)
  const navigate = useNavigate()
  // Un clic sur un pays du globe ouvre l'annuaire filtré sur ce pays.
  const openCountry = (pays: Pays) => navigate(`/structures?pays=${pays}`)

  const primaryCta = !isAuthenticated
    ? { to: '/inscription/entrepreneur', label: 'Créer mon profil gratuit' }
    : role === 'ENTREPRENEUR'
      ? { to: '/phase', label: 'Identifier ma phase' }
      : { to: getHomePath(role), label: 'Accéder à mon espace' }

  return (
    <div className="landing overflow-x-clip">
      {/* ------------------------------------------------------------ Hero */}
      <section className="relative" aria-labelledby="hero-title">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[560px] bg-[radial-gradient(60%_60%_at_85%_10%,var(--primary-50)_0%,transparent_70%)]"
        />
        <div className={cn(container, 'relative grid items-center gap-12 pt-10 pb-16 lg:grid-cols-[1.14fr_0.86fr] lg:gap-16 lg:pt-16 lg:pb-24')}>
          <div>
            <p
              className="rise-in inline-flex items-center gap-2.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-[13px] font-semibold text-ink-strong"
              style={step(0)}
            >
              <span aria-hidden="true" className="flex -space-x-1">
                <span className="size-2.5 rounded-full bg-primary-800 ring-2 ring-card" />
                <span className="size-2.5 rounded-full bg-harvest-400 ring-2 ring-card" />
                <span className="size-2.5 rounded-full bg-primary-500 ring-2 ring-card" />
              </span>
              Bénin · Sénégal · Côte d’Ivoire
            </p>

            <h1
              id="hero-title"
              className="rise-in mt-6 text-[36px] leading-[44px] text-balance sm:text-[48px] sm:leading-[58px] lg:text-[52px] lg:leading-[62px]"
              style={step(1)}
            >
              Le bon accompagnement pour faire pousser votre projet agricole.
            </h1>

            <p className="rise-in mt-6 max-w-xl text-base leading-[26px] text-pretty text-ink-muted sm:text-lg sm:leading-7" style={step(2)}>
              AgriBoussole situe la maturité de votre projet agri-agro et vous oriente vers les structures
              d’accompagnement (SAEI) adaptées à votre phase, à votre ville et à votre filière.
            </p>

            <div className="rise-in mt-10 flex flex-col gap-3 sm:flex-row sm:items-center" style={step(3)}>
              <Link to={primaryCta.to} className={buttonPrimary}>
                {primaryCta.label}
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
              <Link to="/structures" className={buttonGhost}>
                Explorer l’annuaire
              </Link>
            </div>

          </div>

          <figure className="rise-in relative mx-auto w-full max-w-[520px] lg:max-w-none" style={step(2)}>
            <div
              aria-hidden="true"
              className="absolute -inset-3 z-0 rotate-[2.5deg] rounded-[32px] bg-primary-100 sm:-inset-4"
            />
            <img
              src={IMAGES.hero}
              alt="Une productrice ivoirienne tient une grande bassine de farine de maïs devant son atelier."
              width={1600}
              height={1068}
              fetchPriority="high"
              className="relative aspect-[4/3] w-full rounded-[28px] object-cover object-[46%_35%] sm:aspect-[5/4] lg:aspect-[4/5]"
            />

            <div className="absolute -bottom-6 left-3 flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-e3 sm:-left-6">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary-800 text-white">
                <SproutIcon className="size-5" aria-hidden="true" />
              </span>
              <span className="leading-tight">
                {total !== null ? (
                  <span className="tabular block text-2xl font-bold text-ink-strong">
                    <CountUp value={total} />
                  </span>
                ) : (
                  <span className="block text-sm font-semibold text-ink-strong">Annuaire vérifié</span>
                )}
                <span className="text-xs text-ink-muted">structures référencées dans 3 pays</span>
              </span>
            </div>

          </figure>
        </div>
      </section>

      {/* ------------------------------------------------------------ Besoins */}
      <section className="border-t border-border bg-card py-16 sm:py-24" aria-labelledby="besoins-title">
        <div className={container}>
          <div id="besoins-title">
            <SectionHeading
              eyebrow="Par où commencer ?"
              title="Partez de votre besoin, nous trouvons la bonne porte."
              description="Chaque entrée ouvre l’annuaire déjà filtré sur les structures qui répondent à votre situation."
            />
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {NEEDS.map((need, index) => (
              <Reveal key={need.title} step={index}>
                <Link
                  to={need.to}
                  className="group flex h-full flex-col rounded-card border border-border bg-card p-6 shadow-e1 transition-[transform,box-shadow,border-color] duration-300 ease-soft hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-e2 active:scale-[0.98]"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-primary-50 text-primary-700 transition-colors duration-300 group-hover:bg-primary-700 group-hover:text-white">
                    <need.icon className="size-[22px]" aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 text-lg">{need.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{need.description}</p>
                  <span className="mt-auto flex items-center gap-1.5 pt-6 text-sm font-semibold text-primary-700">
                    {need.cta}
                    <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Différenciateur + étapes */}
      <section id="comment-ca-marche" className="scroll-mt-24 bg-primary-50 py-16 sm:py-24" aria-labelledby="etapes-title">
        <div className={cn(container, 'grid items-center gap-12 lg:grid-cols-2 lg:gap-20')}>
          <Reveal className="relative">
            <img
              src={IMAGES.maraichage}
              alt="Des planches de maraîchage irriguées au Bénin, avec un jardinier au loin."
              width={1200}
              height={900}
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full rounded-[28px] object-cover object-[50%_85%] sm:aspect-[4/3] lg:aspect-[4/5]"
            />
            <div className="absolute right-4 bottom-4 left-4 rounded-2xl bg-primary-800/95 p-5 text-white shadow-e3 backdrop-blur-sm sm:right-auto sm:max-w-xs">
              <p className="text-xs font-semibold tracking-[0.12em] text-harvest-300 uppercase">Ce qui change</p>
              <p className="mt-2 text-lg leading-[26px] font-semibold">
                On part de la maturité de votre projet, pas d’une simple liste de contacts.
              </p>
            </div>
          </Reveal>

          <div>
            <div id="etapes-title">
              <SectionHeading
                eyebrow="Comment ça marche"
                title="Une boussole, pas un simple annuaire."
                description="Quatre étapes pour passer de « je ne sais pas à qui m’adresser » à un accompagnement concret."
              />
            </div>

            <ol className="mt-10 divide-y divide-border border-y border-border">
              {STEPS.map((item, index) => (
                <Reveal key={item.title} step={index}>
                  <li className="flex gap-5 py-5">
                    <span className="tabular flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-700 text-sm font-semibold text-white">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="flex items-center gap-2 text-base">
                        <item.icon className="size-[18px] text-primary-700" aria-hidden="true" />
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">{item.description}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>

          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Couverture (globe) */}
      <section id="annuaire" className="scroll-mt-24 py-16 sm:py-24" aria-labelledby="annuaire-title">
        <div className={container}>
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div className="min-w-0">
              <div id="annuaire-title">
                <SectionHeading
                  eyebrow="L’annuaire"
                  title="Trois pays, des structures vérifiées près de chez vous."
                  description="Incubateurs, accélérateurs, financeurs et appui technique : chaque fiche précise la zone d’intervention et les stades accompagnés."
                />
              </div>
              <Reveal step={1} className="mt-10">
                <CoverageStats total={total} />
              </Reveal>
            </div>
            <Reveal step={2}>
              <LandingGlobe focus={null} onSelect={openCountry} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ FAQ */}
      <section id="faq" className="scroll-mt-24 border-t border-border bg-card py-16 sm:py-24" aria-labelledby="faq-title">
        <div className={cn(container, 'grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20')}>
          <div id="faq-title" className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="Questions fréquentes"
              title="Tout savoir avant de vous lancer."
              description="Une autre question ? Contactez directement une structure depuis sa fiche, ou posez-la à l’assistant Boussole IA une fois connecté."
            />
          </div>
          <Reveal>
            <Accordion
              items={FAQ.map((item) => ({ id: item.id, question: item.question, answer: item.answer }))}
              defaultOpen={[FAQ[0].id]}
            />
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ Appel final */}
      <section className="py-20 sm:py-24" aria-labelledby="final-title">
        <div className={container}>
          <Reveal className="relative isolate overflow-hidden rounded-[28px] px-7 py-16 sm:px-14 sm:py-20">
            <img
              src={IMAGES.cultivateur}
              alt=""
              width={1000}
              height={750}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 -z-20 size-full object-cover object-[60%_center]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,var(--primary-800)_0%,color-mix(in_srgb,var(--primary-800)_92%,transparent)_45%,color-mix(in_srgb,var(--primary-800)_55%,transparent)_100%)]"
            />
            <div className="max-w-xl">
              <Eyebrow tone="light">Votre prochaine étape</Eyebrow>
              <h2 id="final-title" className="mt-4 text-[32px] leading-10 text-balance !text-white sm:text-[40px] sm:leading-[48px]">
                Chaque projet agricole mérite le bon accompagnement.
              </h2>
              <p className="mt-5 text-base leading-[26px] text-primary-100 sm:text-lg sm:leading-7">
                Créez votre profil en quelques minutes, identifiez votre phase et découvrez les structures prêtes à
                vous accompagner.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link to={primaryCta.to} className={buttonPrimary}>
                  {primaryCta.label}
                  <ArrowRightIcon className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/structures"
                  className="inline-flex h-[52px] items-center justify-center gap-2 rounded-xl border-[1.5px] border-white/70 px-6 text-[15px] font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-white/10 active:scale-[0.98]"
                >
                  Explorer l’annuaire
                  <ArrowUpRightIcon className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

    </div>
  )
}
