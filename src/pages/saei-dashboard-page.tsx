import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BarChart3Icon,
  BriefcaseBusinessIcon,
  Building2Icon,
  CheckCircle2Icon,
  CircleDashedIcon,
  ClipboardListIcon,
  GraduationCapIcon,
  HeartIcon,
  InboxIcon,
  MapPinIcon,
  MessageSquareIcon,
  MessagesSquareIcon,
  PaletteIcon,
  PlusIcon,
  SparklesIcon,
  StarIcon,
  TrendingUpIcon,
  UsersIcon,
  type LucideIcon,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/features/auth/use-auth'
import {
  EmptyState,
  InitialAvatar,
  KpiTile,
  KpiTileSkeleton,
  SectionCard,
  StatusPill,
} from '@/features/dashboard/components/saei-widgets'
import {
  CANDIDATURE_STATUS,
  OFFRE_STATUS,
  chartTooltipStyle,
  timeAgo,
  weeklySeries,
} from '@/features/dashboard/saei-status'
import { fetchCandidatures, fetchIndicateurs, fetchOffres, fetchSaeiDashboard } from '@/lib/api/engagement'
import { PAYS_LABELS, type Candidature, type SaeiBrief } from '@/lib/api/types'
import { useAsync } from '@/lib/use-async'
import { cn, getDisplayName, mediaUrl } from '@/lib/utils'

const QUICK_ACTIONS: Array<{ to: string; label: string; hint: string; icon: LucideIcon }> = [
  { to: '/saei/offres', label: 'Créer une offre', hint: 'Incubation, financement…', icon: BriefcaseBusinessIcon },
  { to: '/saei/indicateurs', label: 'Publier un indicateur', hint: 'Texte, image ou vidéo', icon: BarChart3Icon },
  { to: '/saei/formations', label: 'Créer une formation', hint: 'Modules et inscrits', icon: GraduationCapIcon },
  { to: '/saei/studio', label: 'Studio de contenu', hint: 'Visuels prêts à partager', icon: PaletteIcon },
  { to: '/saei/entrepreneurs', label: 'Trouver des entrepreneurs', hint: 'Filtrer et contacter', icon: UsersIcon },
  { to: '/saei/assistant', label: 'Boussole IA', hint: 'Rédiger, analyser', icon: SparklesIcon },
]

/** Champs du profil de structure pris en compte pour le taux de complétion. */
function profileCompletion(structure?: SaeiBrief) {
  const checks = [
    { label: 'Nom de la structure', done: Boolean(structure?.nom_structure || structure?.nom_structure_demandee) },
    { label: 'Logo', done: Boolean(structure?.logo) },
    { label: 'Ville', done: Boolean(structure?.ville) },
    { label: 'Pays', done: Boolean(structure?.pays) },
    { label: 'Téléphone', done: Boolean(structure?.telephone_structure) },
  ]
  const done = checks.filter((check) => check.done).length
  return { checks, ratio: done / checks.length }
}

function todayLabel() {
  const label = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function SaeiDashboardPage() {
  const { state } = useAuth()
  const user = state.user
  const dashboard = useAsync(fetchSaeiDashboard, [])
  const candidatures = useAsync(fetchCandidatures, [])
  const offres = useAsync(fetchOffres, [])
  const indicateurs = useAsync(fetchIndicateurs, [])

  const candidatureList = useMemo(() => candidatures.data?.results ?? [], [candidatures.data])
  const offreList = useMemo(() => offres.data?.results ?? [], [offres.data])
  const indicateurList = useMemo(() => indicateurs.data?.results ?? [], [indicateurs.data])

  const weekly = useMemo(() => weeklySeries(candidatureList.map((item) => item.created_at)), [candidatureList])

  const statusData = useMemo(
    () =>
      (Object.keys(CANDIDATURE_STATUS) as Candidature['statut'][])
        .map((key) => ({
          key,
          name: CANDIDATURE_STATUS[key].label,
          color: CANDIDATURE_STATUS[key].color,
          value: candidatureList.filter((item) => item.statut === key).length,
        }))
        .filter((item) => item.value > 0),
    [candidatureList],
  )

  const offersChart = useMemo(
    () =>
      [...offreList]
        .sort((a, b) => b.candidatures_count - a.candidatures_count)
        .slice(0, 6)
        .map((offre) => ({
          name: offre.titre.length > 28 ? `${offre.titre.slice(0, 27)}…` : offre.titre,
          full: offre.titre,
          value: offre.candidatures_count,
        })),
    [offreList],
  )

  const topIndicateurs = useMemo(
    () =>
      [...indicateurList]
        .sort((a, b) => b.likes_count + b.commentaires.length - (a.likes_count + a.commentaires.length))
        .slice(0, 4),
    [indicateurList],
  )

  if (user && user.role !== 'SAEI') return <Navigate to="/" replace />

  const data = dashboard.data
  const structure = data?.structure
  const structureName = structure?.nom_structure || structure?.nom_structure_demandee || 'Votre structure'
  const logo = mediaUrl(structure?.logo)
  const entrepreneurs = data?.entrepreneurs ?? 0
  const connectes = data?.entrepreneurs_connectes ?? 0
  const activeRatio = entrepreneurs > 0 ? connectes / entrepreneurs : 0
  const pending = candidatureList.filter((item) => item.statut === 'ENVOYEE').length
  const accepted = candidatureList.filter((item) => item.statut === 'ACCEPTEE').length
  const treated = candidatureList.filter((item) => item.statut === 'ACCEPTEE' || item.statut === 'REFUSEE').length
  const acceptRate = treated > 0 ? accepted / treated : null
  const openOffers = offreList.filter((offre) => offre.statut === 'PUBLIEE').length
  const completion = profileCompletion(structure)
  const recent = [...candidatureList]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)
  const weeklyTotal = weekly.reduce((sum, item) => sum + item.value, 0)
  const firstLoad = dashboard.loading && !data

  return (
    <div className="content-container space-y-5">
      {/* ── Bandeau d'accueil ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-card bg-[image:var(--gradient-sidebar)] p-5 text-ink-deep shadow-card sm:p-7">
        <div
          className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-white/5"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 right-40 size-56 rounded-full bg-white/5"
          aria-hidden="true"
        />

        <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="flex min-w-0 gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-card bg-white shadow-card sm:size-[72px]">
              {logo ? (
                <img src={logo} alt={`Logo de ${structureName}`} className="size-full object-contain p-1.5" />
              ) : (
                <Building2Icon className="size-7 text-deep" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-deep-muted">{todayLabel()}</p>
              <h1 className="mt-0.5 text-xl leading-tight font-semibold sm:text-2xl">
                Bonjour, {getDisplayName(user?.first_name, user?.last_name, user?.email)}
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-deep-muted">
                <span className="font-medium text-ink-deep">{firstLoad ? '…' : structureName}</span>
                {structure?.ville && (
                  <span className="inline-flex items-center gap-1">
                    <MapPinIcon className="size-3.5" aria-hidden="true" />
                    {structure.ville}, {PAYS_LABELS[structure.pays]}
                  </span>
                )}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to="/saei/offres"
                  className={cn(buttonVariants({ size: 'sm' }), 'gap-1.5')}
                >
                  <PlusIcon className="size-4" aria-hidden="true" />
                  Nouvelle offre
                </Link>
                <Link
                  to="/saei/indicateurs"
                  className={cn(
                    buttonVariants({ size: 'sm', variant: 'outline' }),
                    'gap-1.5 border-white/25 bg-white/10 text-ink-deep hover:bg-white/20 hover:text-ink-deep',
                  )}
                >
                  <BarChart3Icon className="size-4" aria-hidden="true" />
                  Publier un indicateur
                </Link>
              </div>
            </div>
          </div>

          {/* Jauge : part des entrepreneurs actifs */}
          <div className="flex items-center gap-4 rounded-card bg-white/10 p-4 ring-1 ring-white/10 lg:w-[300px]">
            <div className="relative size-[92px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  innerRadius="78%"
                  outerRadius="100%"
                  data={[{ value: Math.round(activeRatio * 100) }]}
                  startAngle={90}
                  endAngle={-270}
                >
                  <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                  <RadialBar
                    dataKey="value"
                    cornerRadius={12}
                    fill="var(--green-badge-high)"
                    background={{ fill: 'rgba(255,255,255,0.14)' }}
                    isAnimationActive
                  />
                </RadialBarChart>
              </ResponsiveContainer>
              <span className="tabular absolute inset-0 flex items-center justify-center text-lg font-bold">
                {Math.round(activeRatio * 100)}%
              </span>
            </div>
            <div className="min-w-0 text-sm">
              <p className="font-semibold">Entrepreneurs actifs</p>
              <p className="mt-0.5 text-xs text-ink-deep-muted">
                <span className="tabular font-medium text-ink-deep">{connectes}</span> connectés sur{' '}
                <span className="tabular font-medium text-ink-deep">{entrepreneurs}</span> inscrits
              </p>
            </div>
          </div>
        </div>
      </section>

      {dashboard.error && (
        <p className="rounded-field bg-row px-4 py-3 text-sm text-ink-body" role="alert">
          {dashboard.error}
        </p>
      )}

      {/* ── Messagerie ──────────────────────────────────────────────── */}
      {(data?.messages_non_lus ?? 0) > 0 && (
        <Link
          to="/saei/messages"
          className="flex items-center gap-3 rounded-card bg-live px-5 py-3.5 text-sm text-deep ring-1 ring-brand/20 transition-colors hover:bg-live/80"
        >
          <MessageSquareIcon className="size-5" aria-hidden="true" />
          <span>
            Vous avez <strong className="tabular">{data?.messages_non_lus}</strong> message(s) non lu(s).
          </span>
          <span className="ml-auto inline-flex items-center gap-1 font-medium">
            Ouvrir la messagerie
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </span>
        </Link>
      )}
      {/* ── Indicateurs clés ─────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {firstLoad ? (
          Array.from({ length: 4 }, (_, index) => <KpiTileSkeleton key={index} />)
        ) : (
          <>
            <KpiTile
              tone="deep"
              label="Candidatures"
              value={data?.candidatures ?? 0}
              icon={ClipboardListIcon}
              hint={
                pending > 0 ? (
                  <Link to="/saei/offres" className="font-medium text-ink-deep underline-offset-2 hover:underline">
                    {pending} à traiter →
                  </Link>
                ) : (
                  'Aucune candidature en attente'
                )
              }
            />
            <KpiTile
              label="Offres publiées"
              value={data?.offres ?? 0}
              icon={BriefcaseBusinessIcon}
              hint={`${openOffers} ouverte${openOffers > 1 ? 's' : ''} aux candidatures`}
            />
            <KpiTile
              label="Taux d’acceptation"
              value={acceptRate === null ? '—' : `${Math.round(acceptRate * 100)}%`}
              icon={CheckCircle2Icon}
              progress={acceptRate ?? 0}
              hint={treated > 0 ? `${accepted} acceptée(s) sur ${treated} traitée(s)` : 'Aucune décision pour le moment'}
            />
            <KpiTile
              label="Note de l’équipe"
              value={
                data?.note_moyenne ? (
                  <>
                    {data.note_moyenne.toFixed(1)}
                    <span className="ml-1 text-sm font-medium text-ink-muted">/5</span>
                  </>
                ) : (
                  '—'
                )
              }
              icon={StarIcon}
              progress={(data?.note_moyenne ?? 0) / 5}
              hint="Évaluations laissées par les entrepreneurs"
            />
          </>
        )}
      </div>

      {/* ── Tendance + statuts ───────────────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard
          className="lg:col-span-2"
          icon={TrendingUpIcon}
          title="Candidatures reçues"
          description="Nombre de candidatures par semaine, sur les 8 dernières semaines."
          action={
            <span className="tabular rounded-pill bg-live px-2.5 py-1 text-xs font-medium text-deep">
              {weeklyTotal} sur la période
            </span>
          }
        >
          {candidatures.loading && !candidatures.data ? (
            <Skeleton className="h-[240px] rounded-field" />
          ) : (
            <div className="h-[240px]" role="img" aria-label={`${weeklyTotal} candidatures sur 8 semaines`}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weekly} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
                  <defs>
                    <linearGradient id="saei-weekly" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                  />
                  <Tooltip
                    contentStyle={chartTooltipStyle}
                    labelFormatter={(label) => `Semaine du ${label}`}
                    formatter={(value) => [value, 'Candidatures']}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="var(--chart-2)"
                    strokeWidth={2.5}
                    fill="url(#saei-weekly)"
                    dot={{ r: 3, fill: 'var(--bg-card)', stroke: 'var(--chart-2)', strokeWidth: 2 }}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </SectionCard>

        <SectionCard icon={CircleDashedIcon} title="Statut des candidatures" description="Où en est chaque dossier.">
          {statusData.length === 0 ? (
            <EmptyState
              icon={InboxIcon}
              title="Aucune candidature"
              description="Les candidatures à vos offres apparaîtront ici."
            />
          ) : (
            <>
              <div className="relative h-[170px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="66%"
                      outerRadius="92%"
                      paddingAngle={3}
                      stroke="none"
                      cornerRadius={4}
                    >
                      {statusData.map((item) => (
                        <Cell key={item.key} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={chartTooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="tabular text-2xl leading-none font-bold text-ink-strong">
                    {candidatureList.length}
                  </span>
                  <span className="mt-1 text-[11px] text-ink-muted">dossiers</span>
                </div>
              </div>
              <ul className="mt-4 space-y-2">
                {statusData.map((item) => (
                  <li key={item.key} className="flex items-center gap-2 text-sm">
                    <span className="size-2.5 rounded-full" style={{ background: item.color }} aria-hidden="true" />
                    <span className="text-ink-body">{item.name}</span>
                    <span className="tabular ml-auto font-semibold text-ink-strong">{item.value}</span>
                    <span className="tabular w-10 text-right text-xs text-ink-muted">
                      {Math.round((item.value / candidatureList.length) * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </SectionCard>
      </div>

      {/* ── Dernières candidatures + offres ──────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-5">
        <SectionCard
          className="lg:col-span-3"
          icon={InboxIcon}
          title="Dernières candidatures"
          description="Les dossiers les plus récents reçus sur vos offres."
          bodyClassName="px-2 sm:px-3"
          action={
            <Link
              to="/saei/offres"
              className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'gap-1 text-deep')}
            >
              Tout voir
              <ArrowRightIcon className="size-3.5" aria-hidden="true" />
            </Link>
          }
        >
          {recent.length === 0 ? (
            <EmptyState
              className="mx-3"
              icon={ClipboardListIcon}
              title="Pas encore de candidature"
              description="Publiez une offre pour recevoir les premiers dossiers d’entrepreneurs."
              action={
                <Link to="/saei/offres" className={buttonVariants({ size: 'sm' })}>
                  Publier une offre
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((candidature) => (
                <li key={candidature.id}>
                  <Link
                    to="/saei/offres"
                    className="flex items-center gap-3 rounded-field px-3 py-3 transition-colors hover:bg-row"
                  >
                    <InitialAvatar
                      name={candidature.entrepreneur.nom}
                      src={mediaUrl(candidature.entrepreneur.photo_profil)}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink-strong">{candidature.entrepreneur.nom}</p>
                      <p className="truncate text-xs text-ink-muted">{candidature.offre.titre}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <StatusPill status={CANDIDATURE_STATUS[candidature.statut]} />
                      <span className="text-[11px] text-ink-muted">{timeAgo(candidature.created_at)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          className="lg:col-span-2"
          icon={BriefcaseBusinessIcon}
          title="Offres les plus demandées"
          description="Candidatures reçues par offre."
        >
          {offersChart.length === 0 ? (
            <EmptyState icon={BriefcaseBusinessIcon} title="Aucune offre publiée" />
          ) : (
            <>
              <div style={{ height: Math.max(140, offersChart.length * 42) }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={offersChart} layout="vertical" margin={{ top: 0, right: 24, bottom: 0, left: 0 }}>
                    <XAxis type="number" hide allowDecimals={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={150}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: 'var(--text-body)' }}
                    />
                    <Tooltip
                      contentStyle={chartTooltipStyle}
                      cursor={{ fill: 'var(--bg-row)' }}
                      labelFormatter={(_, payload) => payload?.[0]?.payload?.full ?? ''}
                      formatter={(value) => [value, 'Candidatures']}
                    />
                    <Bar
                      dataKey="value"
                      fill="var(--chart-2)"
                      radius={[0, 6, 6, 0]}
                      barSize={16}
                      background={{ fill: 'var(--bg-row)', radius: 6 }}
                      label={{ position: 'right', fontSize: 11, fill: 'var(--text-muted)' }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                {(Object.keys(OFFRE_STATUS) as Array<keyof typeof OFFRE_STATUS>).map((key) => {
                  const count = offreList.filter((offre) => offre.statut === key).length
                  if (count === 0) return null
                  return (
                    <StatusPill
                      key={key}
                      status={{ ...OFFRE_STATUS[key], label: `${OFFRE_STATUS[key].label} · ${count}` }}
                    />
                  )
                })}
              </div>
            </>
          )}
        </SectionCard>
      </div>

      {/* ── Indicateurs, profil, actions ─────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard
          icon={HeartIcon}
          title="Indicateurs qui engagent"
          description="Vos publications les plus aimées et commentées."
          action={
            <Link to="/saei/indicateurs" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'text-deep')}>
              Gérer
            </Link>
          }
        >
          {topIndicateurs.length === 0 ? (
            <EmptyState
              icon={BarChart3Icon}
              title="Aucun indicateur publié"
              description="Partagez vos résultats pour gagner en visibilité."
            />
          ) : (
            <ul className="space-y-3">
              {topIndicateurs.map((indicateur, index) => (
                <li key={indicateur.id} className="flex items-center gap-3">
                  <span className="tabular flex size-7 shrink-0 items-center justify-center rounded-full bg-row text-xs font-semibold text-ink-muted">
                    {index + 1}
                  </span>
                  <p className="min-w-0 flex-1 truncate text-sm text-ink-strong">{indicateur.titre}</p>
                  <span className="tabular inline-flex items-center gap-1 text-xs text-ink-muted">
                    <HeartIcon className="size-3.5" aria-hidden="true" />
                    {indicateur.likes_count}
                  </span>
                  <span className="tabular inline-flex items-center gap-1 text-xs text-ink-muted">
                    <MessagesSquareIcon className="size-3.5" aria-hidden="true" />
                    {indicateur.commentaires.length}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          icon={Building2Icon}
          title="Profil de la structure"
          description="Un profil complet inspire confiance aux entrepreneurs."
        >
          <div className="flex items-end justify-between">
            <span className="tabular text-3xl leading-none font-bold text-ink-strong">
              {Math.round(completion.ratio * 100)}%
            </span>
            <span className="text-xs text-ink-muted">complété</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-pill bg-row">
            <div
              className="h-full rounded-pill bg-brand transition-[width] duration-700"
              style={{ width: `${Math.round(completion.ratio * 100)}%` }}
            />
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2">
            {completion.checks.map((check) => (
              <li key={check.label} className="flex items-center gap-1.5 text-xs">
                {check.done ? (
                  <CheckCircle2Icon className="size-3.5 text-brand" aria-hidden="true" />
                ) : (
                  <CircleDashedIcon className="size-3.5 text-ink-muted" aria-hidden="true" />
                )}
                <span className={check.done ? 'text-ink-body' : 'text-ink-muted'}>{check.label}</span>
              </li>
            ))}
          </ul>
          {completion.ratio < 1 && (
            <Link
              to="/saei/profil"
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'mt-5 w-full')}
            >
              Compléter mon profil
            </Link>
          )}
        </SectionCard>

        <SectionCard icon={SparklesIcon} title="Actions rapides" bodyClassName="pt-3">
          <div className="grid grid-cols-2 gap-2">
            {QUICK_ACTIONS.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className="group flex flex-col gap-2 rounded-field border border-border p-3 transition-colors hover:border-brand/50 hover:bg-row"
              >
                <span className="flex items-center justify-between">
                  <span className="flex size-8 items-center justify-center rounded-field bg-live text-deep">
                    <action.icon className="size-4" aria-hidden="true" />
                  </span>
                  <ArrowUpRightIcon
                    className="size-3.5 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
                <span className="text-xs leading-snug font-medium text-ink-strong">{action.label}</span>
                <span className="-mt-1 text-[11px] leading-snug text-ink-muted">{action.hint}</span>
              </Link>
            ))}
          </div>
        </SectionCard>
      </div>

    </div>
  )
}
