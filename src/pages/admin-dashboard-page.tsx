import {
  AlertCircleIcon,
  ArrowRightIcon,
  Building2Icon,
  FilterIcon,
  MapPinIcon,
  RefreshCwIcon,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PendingRequests } from '@/features/admin/pending-requests'
import { useAuth } from '@/features/auth/use-auth'
import { DonutCard } from '@/features/dashboard/components/donut-card'
import { FilterBar } from '@/features/dashboard/components/filter-bar'
import { LineCard } from '@/features/dashboard/components/line-card'
import { LivePill, PageHeader } from '@/features/dashboard/components/page-header'
import { StatCard } from '@/features/dashboard/components/stat-card'
import {
  formatDashboardDate,
  type CountryOverview,
  type DashboardData,
} from '@/features/dashboard/dashboard-data'
import { CoverageSection } from '@/features/dashboard/components/coverage-section'
import { DEFAULT_FILTERS, type DashboardFilters } from '@/features/dashboard/filters'
import { fetchAdminDashboard } from '@/lib/api/admin'
import { PAYS_LABELS, type Pays } from '@/lib/api/types'
import { useAsync } from '@/lib/use-async'
import { getDisplayName } from '@/lib/utils'

const TYPOLOGIE_LABELS: Record<string, string> = {
  incubateur: 'Incubateur',
  accelerateur: 'Accélérateur',
  recherche_innovation: 'Recherche & innovation',
  appui_technique: 'Appui technique',
  financement: 'Financement',
  plateforme_reseau: 'Plateforme & réseau',
}
const SOURCE_LABELS: Record<string, string> = {
  enquetee: 'Enquêtées',
  revue_documentaire: 'Revue documentaire',
}

const ACTIVITY_LINES = [
  { key: 'inscriptions', label: 'Inscriptions', color: 'var(--chart-1)' },
  { key: 'quiz', label: 'Quiz réalisés', color: 'var(--chart-3)' },
  { key: 'candidatures', label: 'Candidatures', color: 'var(--chart-5)', dashed: true },
]

/** Une fiche non mise à jour depuis plus d'un an est signalée « à actualiser ». */
function isOutdated(row: CountryOverview): boolean {
  if (!row.derniereMaj) return true
  return Date.now() - new Date(row.derniereMaj).getTime() > 365 * 24 * 3600 * 1000
}

function BarList({
  rows,
  empty = 'Aucune donnée pour ces filtres.',
}: {
  rows: Array<{ label: string; value: number; detail?: string }>
  empty?: string
}) {
  if (rows.length === 0) return <p className="text-sm text-ink-muted">{empty}</p>
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((row) => (
        <li key={row.label}>
          <div className="mb-1 flex items-center justify-between gap-3 text-sm">
            <span className="text-ink-body">{row.label}</span>
            <span className="tabular font-medium text-ink-strong">
              {row.value} %{row.detail && <span className="ml-1 text-xs font-normal text-ink-muted">{row.detail}</span>}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-pill bg-row">
            <div
              className="h-full rounded-pill bg-deep"
              style={{ width: `${Math.min(100, Math.max(0, row.value))}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

function DashboardCard({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="rounded-card bg-card p-6 shadow-card ring-1 ring-border">
      <h2 className="text-lg leading-[1.3] font-semibold text-ink-strong">{title}</h2>
      {description && <p className="mt-0.5 text-[13px] text-ink-muted">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

function ImpactSection({ data }: { data: DashboardData }) {
  return (
    <section
      aria-labelledby="impact-titre"
      className="mt-5 rounded-card bg-card p-6 shadow-card ring-1 ring-border"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="impact-titre" className="text-lg leading-[1.3] font-semibold text-ink-strong">
            Indicateurs d’impact
          </h2>
          <p className="mt-0.5 text-[13px] text-ink-muted">
            Part des {data.impact.entrepreneurs} entrepreneurs inscrits · {data.impact.nouveaux}{' '}
            nouveaux sur la période ({data.periodeLabel.toLowerCase()}).
          </p>
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {data.impact.indicateurs.map((indicator) => (
          <article key={indicator.key} className="rounded-field bg-row px-4 py-3.5">
            <p className="text-xs font-medium text-ink-muted">{indicator.label}</p>
            <p className="tabular mt-1 text-2xl font-semibold text-ink-strong">
              {indicator.pct}
              <span className="ml-0.5 text-sm font-medium text-ink-muted">%</span>
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-pill bg-card">
              <div className="h-full rounded-pill bg-brand" style={{ width: `${indicator.pct}%` }} />
            </div>
            <p className="tabular mt-1.5 text-xs text-ink-muted">{indicator.value} entrepreneurs</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function CountryTable({
  rows,
  selected,
  onSelect,
}: {
  rows: CountryOverview[]
  selected: string
  onSelect: (pays: Pays | '') => void
}) {
  return (
    <section
      aria-labelledby="vue-pays-titre"
      className="mt-5 rounded-card bg-card p-6 shadow-card ring-1 ring-border"
    >
      <h2 id="vue-pays-titre" className="text-lg leading-[1.3] font-semibold text-ink-strong">
        Vue multi-pays
      </h2>
      <p className="mt-0.5 text-[13px] text-ink-muted">
        Comparaison Bénin, Sénégal et Côte d’Ivoire (filtres de structures appliqués, tous les entrepreneurs).
      </p>
      <div className="mt-4 overflow-x-auto rounded-field border border-border">
        <Table>
          <TableHeader>
            <TableRow className="bg-row hover:bg-row">
              {['Pays', 'Structures', 'SAEI actives', 'Entrepreneurs', 'Femmes', 'Jeunes', 'Phase identifiée', 'Accompagnés', ''].map(
                (label) => (
                  <TableHead
                    key={label || 'action'}
                    className="text-[11px] tracking-[0.04em] whitespace-nowrap text-ink-muted uppercase first:pl-3"
                  >
                    {label}
                  </TableHead>
                ),
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.code} data-state={selected === row.code ? 'selected' : undefined}>
                <TableCell className="pl-3 font-medium text-ink-strong">{row.name}</TableCell>
                <TableCell className="tabular">{row.structures}</TableCell>
                <TableCell className="tabular">{row.saeiActives}</TableCell>
                <TableCell className="tabular">{row.entrepreneurs}</TableCell>
                <TableCell className="tabular">{row.femmesPct} %</TableCell>
                <TableCell className="tabular">{row.jeunesPct} %</TableCell>
                <TableCell className="tabular">{row.quizPct} %</TableCell>
                <TableCell className="tabular">{row.accompagnesPct} %</TableCell>
                <TableCell className="pr-3 text-right">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onSelect(selected === row.code ? '' : row.code)}
                    aria-label={`Filtrer sur ${row.name}`}
                  >
                    <FilterIcon className="size-3.5" aria-hidden="true" />
                    {selected === row.code ? 'Tous' : 'Filtrer'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}

function DashboardSkeleton() {
  return (
    <div className="mt-5 flex flex-col gap-5" aria-hidden="true">
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-[98px] rounded-card bg-row" />
        ))}
      </div>
      <Skeleton className="h-40 rounded-card bg-row" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-80 rounded-card bg-row" />
        <Skeleton className="h-80 rounded-card bg-row" />
      </div>
    </div>
  )
}

export function AdminDashboardPage() {
  const { state } = useAuth()
  const user = state.user
  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_FILTERS)
  const [applied, setApplied] = useState<DashboardFilters>(DEFAULT_FILTERS)
  const { data, loading, error, reload } = useAsync(() => fetchAdminDashboard(applied), [applied])

  if (!user) return null

  function applyCountry(pays: Pays | '') {
    const next = { ...applied, pays }
    setFilters(next)
    setApplied(next)
  }

  const appliedLabels = [
    applied.pays && `Pays : ${PAYS_LABELS[applied.pays as Pays]}`,
    applied.typologie && `Typologie : ${TYPOLOGIE_LABELS[applied.typologie]}`,
    applied.source && `Source : ${SOURCE_LABELS[applied.source]}`,
    data && `Période : ${data.periodeLabel}`,
  ].filter(Boolean)

  const donut = data
    ? applied.pays || applied.typologie
      ? {
          title: 'Structures par typologie',
          description: 'Une structure peut relever de plusieurs typologies.',
          rows: data.structuresParTypologie,
        }
      : {
          title: 'Répartition des structures',
          description: 'Structures publiées dans l’annuaire, par pays.',
          rows: data.structuresParPays,
        }
    : null

  return (
    <div className="content-container">
      <PageHeader
        eyebrow="Espace d’administration"
        title={`Bonjour, ${getDisplayName(user.first_name, user.last_name, user.email)} !`}
        description="Voici l'état de l'écosystème d'accompagnement"
        actions={
          <>
            <Button size="sm" variant="outline" onClick={() => void reload()} disabled={loading}>
              <RefreshCwIcon className="size-3.5" aria-hidden="true" />
              Rafraîchir
            </Button>
            {data && <LivePill date={formatDashboardDate(data.updatedAt)} />}
          </>
        }
      />

      <FilterBar filters={filters} onChange={setFilters} onApply={() => setApplied({ ...filters })} />

      {appliedLabels.length > 0 && (
        <p className="mt-2 text-xs text-ink-muted">Filtres appliqués — {appliedLabels.join(' · ')}</p>
      )}

      {error && (
        <Alert variant="destructive" className="mt-5">
          <AlertCircleIcon />
          <AlertTitle>Impossible de charger le tableau de bord</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-2">
            <span>{error}</span>
            <Button size="sm" variant="outline" onClick={() => void reload()}>
              Réessayer
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {!data && loading && <DashboardSkeleton />}

      {data && donut && (
        <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
          <div className="mt-5 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard kpi={data.kpis.structures} />
            <StatCard kpi={data.kpis.demandes} />
            <StatCard kpi={data.kpis.entrepreneurs} />
            <StatCard kpi={data.kpis.completude} />
          </div>

          <CoverageSection rows={data.vuePays} selected={applied.pays as Pays | ''} onSelect={applyCountry} />

          <ImpactSection data={data} />

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <DonutCard
              title={donut.title}
              description={donut.description}
              data={donut.rows}
              unit="structures"
              statusTitle="Mise à jour des fiches par pays"
              statusRows={data.vuePays
                .filter((row) => !applied.pays || row.code === applied.pays)
                .map((row) => ({
                  name: row.name,
                  value: row.structures,
                  tone: isOutdated(row) ? 'warning' : 'success',
                  hint: row.derniereMaj
                    ? isOutdated(row)
                      ? 'à actualiser'
                      : `maj ${formatDashboardDate(row.derniereMaj)}`
                    : 'non datée',
                }))}
            />
            <LineCard
              title="Activité de la plateforme"
              description={`Inscriptions, quiz et candidatures par ${data.activite.granularite} · ${data.periodeLabel.toLowerCase()}.`}
              activity={data.activite}
              analysisTitle="Analyse"
              xKey="periode"
              lines={ACTIVITY_LINES}
            />
          </div>

          <CountryTable rows={data.vuePays} selected={applied.pays} onSelect={applyCountry} />

          <div className="mt-5">
            <PendingRequests compact />
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <DashboardCard
              title="Stades de maturité"
              description="Entrepreneurs ayant identifié leur phase via le quiz."
            >
              <BarList
                rows={data.phases
                  .filter((phase) => phase.value > 0)
                  .map((phase) => ({ label: phase.label, value: phase.pct, detail: `(${phase.value})` }))}
                empty="Aucun quiz réalisé pour ces filtres."
              />
            </DashboardCard>

            <DashboardCard title="Couverture géographique" description="Villes comptant le plus de structures.">
              {data.couverture.length === 0 ? (
                <p className="text-sm text-ink-muted">Aucune structure pour ces filtres.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {data.couverture.map((row) => {
                    const low = row.structures < 3
                    return (
                      <li
                        key={row.ville}
                        className="flex items-center justify-between gap-3 rounded-field bg-row px-3.5 py-2.5 text-sm"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <MapPinIcon className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                          <span className="truncate font-medium text-ink-body">{row.ville}</span>
                          {low && <span className="text-[11px] text-warning">zone peu couverte</span>}
                        </span>
                        <span className="tabular font-medium text-ink-strong">{row.structures}</span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </DashboardCard>

            <DashboardCard
              title="Stades couverts par les structures"
              description="Part des fiches (stade renseigné) qui accompagnent chaque stade."
            >
              <BarList rows={data.stadesCouverts} />
            </DashboardCard>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <DashboardCard title="Administrateurs">
              <p className="mb-4 text-[13px] text-ink-muted">
                {data.administrateurs} administrateur{data.administrateurs > 1 ? 's' : ''} actif
                {data.administrateurs > 1 ? 's' : ''} · {data.saeiActives} SAEI active
                {data.saeiActives > 1 ? 's' : ''}. Créez ou supprimez les comptes ADMIN depuis
                l’espace dédié.
              </p>
              <Button asChild>
                <Link to="/admin/administrateurs">
                  <Building2Icon className="size-4" aria-hidden="true" />
                  Gérer les administrateurs
                  <ArrowRightIcon className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </DashboardCard>

            <DashboardCard title="Activité récente" description={data.periodeLabel}>
              {data.journal.length === 0 ? (
                <p className="text-sm text-ink-muted">Aucune activité sur la période.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {data.journal.map((entry) => (
                    <li key={`${entry.date}-${entry.action}`} className="rounded-field bg-row px-3.5 py-2.5">
                      <p className="text-sm font-medium text-ink-strong">{entry.action}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {entry.auteur} · {entry.date}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </DashboardCard>
          </div>
        </div>
      )}
    </div>
  )
}
