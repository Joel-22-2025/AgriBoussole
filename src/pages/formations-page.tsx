import { GraduationCapIcon, SearchIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/features/auth/use-auth'
import { PageHeader } from '@/features/dashboard/components/page-header'
import { FormationCard } from '@/features/formations/formation-ui'
import { fetchFormations } from '@/lib/api/formations'
import { PHASE_LABELS, type PhaseKey } from '@/lib/api/types'
import { useAsync } from '@/lib/use-async'

/** Catalogue des formations publiées par les SAEI et suivi des formations de l'entrepreneur. */
export function FormationsPage() {
  const { state } = useAuth()
  const profile = state.profile
  const phase = (profile && 'phase' in profile ? profile.phase : null) as PhaseKey | null

  const [tab, setTab] = useState<'catalogue' | 'mes'>('catalogue')
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [onlyMyPhase, setOnlyMyPhase] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(search.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [search])

  const { data, loading, error } = useAsync(
    () =>
      fetchFormations({
        search: debounced,
        phase: onlyMyPhase && phase ? phase : '',
        mes: tab === 'mes',
      }),
    [debounced, onlyMyPhase, phase, tab],
  )
  const formations = data?.results ?? []

  return (
    <div className="content-container">
      <PageHeader
        eyebrow="Espace de formation"
        title="Formations des structures d’accompagnement"
        description="Suivez des parcours conçus par les SAEI, module par module, à votre rythme."
      />

      <div className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-filter ring-1 ring-border md:flex-row md:items-center">
        <Tabs value={tab} onValueChange={(value) => setTab(value as 'catalogue' | 'mes')}>
          <TabsList>
            <TabsTrigger value="catalogue">Catalogue</TabsTrigger>
            <TabsTrigger value="mes">Mes formations</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher une formation, une filière…"
            aria-label="Rechercher une formation"
            className="pl-9"
          />
        </div>
        {phase && (
          <label className="flex items-center gap-2 text-sm whitespace-nowrap text-ink-body">
            <Switch checked={onlyMyPhase} onCheckedChange={setOnlyMyPhase} />
            Adaptées à ma phase ({PHASE_LABELS[phase]})
          </label>
        )}
      </div>

      {error && <p className="mt-5 rounded-field bg-row px-4 py-3 text-sm text-ink-body">{error}</p>}

      {loading && !data && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-64 rounded-card bg-row" />
          ))}
        </div>
      )}

      {data && formations.length === 0 && (
        <div className="mt-5 flex flex-col items-center gap-2 rounded-card bg-card px-6 py-14 text-center shadow-card ring-1 ring-border">
          <GraduationCapIcon className="size-10 text-ink-muted" aria-hidden="true" />
          <p className="font-medium text-ink-strong">
            {tab === 'mes' ? 'Vous ne suivez aucune formation' : 'Aucune formation trouvée'}
          </p>
          <p className="max-w-md text-sm text-ink-muted">
            {tab === 'mes'
              ? 'Inscrivez-vous à une formation du catalogue pour la retrouver ici.'
              : 'Modifiez votre recherche ou revenez bientôt : les SAEI publient régulièrement de nouveaux parcours.'}
          </p>
        </div>
      )}

      {formations.length > 0 && (
        <div className={`mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${loading ? 'opacity-60' : ''}`}>
          {formations.map((formation) => (
            <FormationCard key={formation.id} formation={formation} to={`/formations/${formation.id}`} />
          ))}
        </div>
      )}
    </div>
  )
}
