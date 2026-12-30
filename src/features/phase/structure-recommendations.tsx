import {
  AlertCircleIcon,
  ExternalLinkIcon,
  MailIcon,
  RefreshCwIcon,
  SearchIcon,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { StructureCard, StructureCardSkeleton } from '@/features/structures/structure-card'
import { getApiError } from '@/lib/api/errors'
import { fetchPhaseRecommendations } from '@/lib/api/phase'
import {
  PAYS_LABELS,
  type EntrepreneurProfile,
  type PhaseRecommendationsResponse,
  type PhaseResult,
  type StructureRecommendation,
} from '@/lib/api/types'

function RecommendationCard({ structure }: { structure: StructureRecommendation }) {
  const hasActions = Boolean(structure.site_web || structure.email_structure)
  return (
    <StructureCard
      structure={structure}
      reasons={structure.match_reasons}
      actions={
        hasActions ? (
          <>
            {structure.site_web && (
              <a
                href={structure.site_web}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-primary-700 underline-offset-4 hover:underline"
              >
                <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
                Site web
              </a>
            )}
            {structure.email_structure && (
              <a
                href={`mailto:${structure.email_structure}`}
                className="inline-flex items-center gap-1 text-ink-muted hover:text-ink-strong"
              >
                <MailIcon className="size-3.5" aria-hidden="true" />
                E-mail
              </a>
            )}
          </>
        ) : undefined
      }
    />
  )
}

function RecommendationSkeleton() {
  return <StructureCardSkeleton />
}

export function StructureRecommendations({
  profile,
  result,
}: {
  profile: EntrepreneurProfile
  result: PhaseResult
}) {
  const [recommendations, setRecommendations] =
    useState<PhaseRecommendationsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    // oxlint-disable react/set-state-in-effect -- synchronisation du chargement des recommandations
    setLoading(true)
    setError(null)
    setRecommendations(null)
    // oxlint-enable react/set-state-in-effect

    fetchPhaseRecommendations()
      .then((payload) => {
        if (active) setRecommendations(payload)
      })
      .catch((cause: unknown) => {
        if (active) setError(getApiError(cause).message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const pays = recommendations?.pays ?? profile.pays
  const stade = recommendations?.stade ?? result.stade
  const annuaireParams = new URLSearchParams({ pays })
  if (profile.ville) annuaireParams.set('ville', profile.ville)
  if (stade) annuaireParams.set('stade', stade)
  const annuaireHref = `/structures?${annuaireParams.toString()}`

  return (
    <section className="space-y-4" aria-labelledby="recommandations-title">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 id="recommandations-title" className="text-lg font-semibold">
            Structures recommandées pour vous
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Proposition automatique en {PAYS_LABELS[pays]}
            {profile.ville ? ` · ${profile.ville}` : ''}
            {stade ? ` · stade « ${stade} »` : ''}, classée par pertinence.
          </p>
        </div>
        {recommendations && (
          <Badge variant="secondary" className="w-fit shrink-0">
            {recommendations.count} structure{recommendations.count > 1 ? 's' : ''}
          </Badge>
        )}
      </div>

      {recommendations?.fallback_all_pays && (
        <Alert>
          <AlertDescription>
            Aucune structure publiée n’est enregistrée dans votre pays pour le moment. Nous
            vous proposons donc l’ensemble des structures disponibles.
          </AlertDescription>
        </Alert>
      )}

      {loading && (
        <div className="grid gap-4 md:grid-cols-2" aria-busy="true" aria-label="Chargement des recommandations">
          <RecommendationSkeleton />
          <RecommendationSkeleton />
        </div>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircleIcon className="size-4" />
          <AlertTitle>Recommandations indisponibles</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-3">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
              <RefreshCwIcon className="size-4" />
              Réessayer
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {!loading && !error && recommendations?.count === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
            <SearchIcon className="size-6 text-muted-foreground" />
            <p className="font-medium">Aucune structure disponible</p>
            <p className="max-w-md text-sm text-muted-foreground">
              L’annuaire ne contient pas encore de structure publiée. Consultez-le
              régulièrement : de nouvelles structures sont ajoutées.
            </p>
          </CardContent>
        </Card>
      )}

      {!loading && !error && recommendations && recommendations.count > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {recommendations.results.map((structure) => (
            <RecommendationCard key={structure.id} structure={structure} />
          ))}
        </div>
      )}

      <Link
        to={annuaireHref}
        className={buttonVariants({ variant: 'outline', size: 'sm' })}
      >
        <SearchIcon className="size-4" />
        Affiner dans l’annuaire
      </Link>
    </section>
  )
}
