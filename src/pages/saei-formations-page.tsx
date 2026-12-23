import { GraduationCapIcon, PlusIcon } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/features/dashboard/components/page-header'
import { FormationCard, FormationFormDialog } from '@/features/formations/formation-ui'
import { fetchFormations } from '@/lib/api/formations'
import { useAsync } from '@/lib/use-async'

export function SaeiFormationsPage() {
  const navigate = useNavigate()
  const { data, loading, error } = useAsync(() => fetchFormations(), [])
  const [createOpen, setCreateOpen] = useState(false)
  const formations = data?.results ?? []
  const publiees = formations.filter((formation) => formation.statut === 'PUBLIEE').length
  const inscrits = formations.reduce((sum, formation) => sum + formation.inscrits_count, 0)

  return (
    <div className="content-container">
      <PageHeader
        eyebrow="Espace SAEI"
        title="Espace de formation"
        description="Créez des parcours en modules (texte, vidéo, supports), publiez-les et suivez la progression des entrepreneurs inscrits."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <PlusIcon className="size-4" aria-hidden="true" />
            Nouvelle formation
          </Button>
        }
      />

      {data && (
        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          {[
            ['Formations', formations.length],
            ['Publiées', publiees],
            ['Inscriptions', inscrits],
          ].map(([label, value]) => (
            <div key={label} className="rounded-card bg-card px-5 py-4 shadow-card ring-1 ring-border">
              <p className="text-xs font-medium text-ink-muted">{label}</p>
              <p className="tabular mt-1 text-2xl font-semibold text-ink-strong">{value}</p>
            </div>
          ))}
        </div>
      )}

      {error && <p className="rounded-field bg-row px-4 py-3 text-sm text-ink-body">{error}</p>}

      {loading && !data && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-64 rounded-card bg-row" />
          ))}
        </div>
      )}

      {data && formations.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-card bg-card px-6 py-14 text-center shadow-card ring-1 ring-border">
          <GraduationCapIcon className="size-10 text-ink-muted" aria-hidden="true" />
          <p className="font-medium text-ink-strong">Aucune formation pour le moment</p>
          <p className="max-w-md text-sm text-ink-muted">
            Créez votre premier parcours : il reste en brouillon tant que vous ne le publiez pas.
          </p>
          <Button onClick={() => setCreateOpen(true)}>
            <PlusIcon className="size-4" aria-hidden="true" />
            Créer une formation
          </Button>
        </div>
      )}

      {formations.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {formations.map((formation) => (
            <FormationCard
              key={formation.id}
              formation={formation}
              to={`/saei/formations/${formation.id}`}
              showStatus
            />
          ))}
        </div>
      )}

      {createOpen && (
        <FormationFormDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          onSaved={(formation) => navigate(`/saei/formations/${formation.id}`)}
        />
      )}
    </div>
  )
}
