import { BellIcon, MousePointerClickIcon, SearchIcon, UserPlusIcon, UsersIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/features/auth/use-auth'
import { PageHeader } from '@/features/dashboard/components/page-header'
import { EmptyState, InitialAvatar } from '@/features/dashboard/components/saei-widgets'
import {
  addMembreEquipe,
  fetchSaeiEntrepreneurs,
  notifyEntrepreneur,
} from '@/lib/api/engagement'
import { PHASE_LABELS, PAYS_LABELS } from '@/lib/api/types'
import type { EntrepreneurBrief } from '@/lib/api/types'
import { useAsync } from '@/lib/use-async'
import { cn, formatDate, mediaUrl } from '@/lib/utils'

export function SaeiEntrepreneursPage() {
  const { state } = useAuth()
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [connectes, setConnectes] = useState(false)
  const [selected, setSelected] = useState<EntrepreneurBrief | null>(null)
  const [message, setMessage] = useState('')
  const [role, setRole] = useState('')
  const [sending, setSending] = useState(false)

  // Évite un appel API à chaque frappe.
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(search.trim()), 350)
    return () => window.clearTimeout(timer)
  }, [search])

  const { data, loading, error, reload } = useAsync(
    () => fetchSaeiEntrepreneurs({ search: debounced, connectes }),
    [debounced, connectes],
  )

  if (state.user && state.user.role !== 'SAEI') return <Navigate to="/" replace />

  async function handleNotify() {
    if (!selected || !message.trim()) return
    setSending(true)
    try {
      await notifyEntrepreneur(selected.id, message.trim())
      toast.success('Message envoyé à l’entrepreneur.')
      setMessage('')
      await reload()
    } catch {
      toast.error('Le message n’a pas pu être envoyé.')
    } finally {
      setSending(false)
    }
  }

  async function handleAddToTeam() {
    if (!selected) return
    setSending(true)
    try {
      await addMembreEquipe(selected.id, role.trim())
      toast.success('Entrepreneur ajouté à votre équipe.')
      setRole('')
      await reload()
    } catch {
      toast.error('Impossible d’ajouter cet entrepreneur à l’équipe.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="content-container">
      <PageHeader
        eyebrow="Espace SAEI"
        title="Entrepreneurs de la plateforme"
        description="Suivez les profils, leur phase et envoyez-leur un message personnel."
      />

      <div className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-filter ring-1 ring-border sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Nom, email ou ville…"
            aria-label="Rechercher un entrepreneur"
            className="pl-9"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-ink-body">
          <Switch checked={connectes} onCheckedChange={setConnectes} />
          Connectés uniquement
        </label>
        <span className="tabular inline-flex items-center gap-1.5 text-xs text-ink-muted sm:border-l sm:border-border sm:pl-3">
          <UsersIcon className="size-3.5" aria-hidden="true" />
          {data ? `${data.count} résultat${data.count > 1 ? 's' : ''}` : '…'}
        </span>
      </div>

      {error && <p className="mt-4 rounded-field bg-row px-4 py-3 text-sm" role="alert">{error}</p>}

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-3">
          {loading && !data &&
            Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-[76px] rounded-card" />)}
          {data?.results.length === 0 && (
            <EmptyState
              icon={SearchIcon}
              title="Aucun entrepreneur trouvé"
              description="Essayez un autre nom, une autre ville ou désactivez le filtre « Connectés »."
            />
          )}
          {data?.results.map((entrepreneur) => {
            const active = selected?.id === entrepreneur.id
            return (
              <button
                key={entrepreneur.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelected(entrepreneur)
                  setMessage('')
                  setRole('')
                }}
                className={cn(
                  'flex w-full items-center gap-3 rounded-card bg-card p-4 text-left shadow-card ring-1 transition-all hover:ring-brand/40 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none',
                  active ? 'ring-2 ring-brand' : 'ring-border',
                )}
              >
                <InitialAvatar name={entrepreneur.nom} src={mediaUrl(entrepreneur.photo_profil)} className="size-11" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink-strong">{entrepreneur.nom}</p>
                  <p className="truncate text-xs text-ink-muted">{entrepreneur.user.email}</p>
                  <p className="truncate text-xs text-ink-muted">
                    {[entrepreneur.ville, PAYS_LABELS[entrepreneur.pays]].filter(Boolean).join(', ')}
                    {entrepreneur.user.last_login && ` · vu le ${formatDate(entrepreneur.user.last_login)}`}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Badge variant="secondary" className="text-[11px]">
                    {entrepreneur.phase ? PHASE_LABELS[entrepreneur.phase] : 'Phase non définie'}
                  </Badge>
                  {entrepreneur.score_phase !== null && (
                    <span className="tabular text-[11px] text-ink-muted">Score {entrepreneur.score_phase}/21</span>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        <Card className="h-fit lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle className="text-base">
              {selected ? `Contacter ${selected.nom}` : 'Actions'}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {!selected ? (
              <EmptyState
                icon={MousePointerClickIcon}
                title="Aucun entrepreneur sélectionné"
                description="Choisissez un profil dans la liste pour lui écrire ou l’ajouter à votre équipe."
              />
            ) : (
              <>
                <div>
                  <label htmlFor="message-entrepreneur" className="text-xs font-medium text-ink-muted">
                    Message personnel
                  </label>
                  <Textarea
                    id="message-entrepreneur"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    rows={5}
                    placeholder="Bonjour…"
                    className="mt-1"
                  />
                  <Button
                    type="button"
                    className="mt-2 w-full gap-2"
                    onClick={() => void handleNotify()}
                    disabled={sending || !message.trim()}
                  >
                    <BellIcon className="size-4" />
                    Envoyer la notification
                  </Button>
                </div>
                <div className="border-t border-border pt-4">
                  <label htmlFor="role-equipe" className="text-xs font-medium text-ink-muted">
                    Rôle dans votre équipe (facultatif)
                  </label>
                  <Input
                    id="role-equipe"
                    value={role}
                    onChange={(event) => setRole(event.target.value)}
                    placeholder="Chargé de projet"
                    className="mt-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-2 w-full gap-2"
                    onClick={() => void handleAddToTeam()}
                    disabled={sending}
                  >
                    <UserPlusIcon className="size-4" />
                    Ajouter à l’équipe
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
