import { Building2Icon, MapPinIcon, MessageSquareIcon, SearchIcon, SendIcon } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/features/auth/use-auth'
import { PageHeader } from '@/features/dashboard/components/page-header'
import { EmptyState } from '@/features/dashboard/components/saei-widgets'
import { DiscussionPanel } from '@/features/reseau/discussion-panel'
import { getApiError } from '@/lib/api/errors'
import { fetchAnnuaire, openDirectDiscussion, type PersonneAnnuaire } from '@/lib/api/reseau'
import { PAYS_LABELS, type Pays } from '@/lib/api/types'
import { useAsync } from '@/lib/use-async'
import { mediaUrl } from '@/lib/utils'

export function SaeiReseauPage() {
  const { state } = useAuth()
  const pays = (state.profile && 'pays' in state.profile ? state.profile.pays : '') as Pays | ''
  const [params, setParams] = useSearchParams()
  const onglet = params.get('onglet') === 'discussions' ? 'discussions' : 'structures'
  const discussionId = Number(params.get('d')) || null
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [writing, setWriting] = useState<PersonneAnnuaire | null>(null)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(search.trim()), 350)
    return () => window.clearTimeout(timer)
  }, [search])

  const { data, loading, error } = useAsync(() => fetchAnnuaire({ search: debounced }), [debounced])

  function go(next: { onglet?: string; d?: number | null }) {
    const search = new URLSearchParams(params)
    if (next.onglet) search.set('onglet', next.onglet)
    if (next.d !== undefined) {
      if (next.d) search.set('d', String(next.d))
      else search.delete('d')
    }
    setParams(search)
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!writing || !message.trim()) return
    setSending(true)
    try {
      const discussion = await openDirectDiscussion(writing.id, message.trim())
      toast.success(`Message envoyé à ${writing.nom}.`)
      setWriting(null)
      setMessage('')
      setRefreshKey((key) => key + 1)
      go({ onglet: 'discussions', d: discussion.id })
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="content-container">
      <PageHeader
        eyebrow="Espace SAEI"
        title="Réseau des structures"
        description={`Les structures d’accompagnement validées${pays ? ` au ${PAYS_LABELS[pays]}` : ' de votre pays'} : écrivez-leur pour coordonner vos programmes ou orienter des entrepreneurs.`}
      />

      <Tabs value={onglet} onValueChange={(value) => go({ onglet: value })}>
        <TabsList>
          <TabsTrigger value="structures">
            <Building2Icon className="size-4" aria-hidden="true" />
            Structures {data ? `(${data.count})` : ''}
          </TabsTrigger>
          <TabsTrigger value="discussions">
            <MessageSquareIcon className="size-4" aria-hidden="true" />
            Discussions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="structures" className="mt-4">
          <div className="relative mb-4 max-w-md">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Nom de la structure ou ville…"
              aria-label="Rechercher une structure"
              className="pl-9"
            />
          </div>
          {error && <p className="mb-4 rounded-field bg-row px-4 py-3 text-sm" role="alert">{error}</p>}
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {loading && !data && Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-36 rounded-card" />)}
            {data?.results.map((structure) => (
              <li key={structure.id} className="flex min-w-0 flex-col rounded-card bg-card p-5 shadow-card ring-1 ring-border">
                <div className="flex items-center gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-field bg-row">
                    {structure.photo ? (
                      <img src={mediaUrl(structure.photo) ?? ''} alt="" className="size-full object-contain p-1" />
                    ) : (
                      <Building2Icon className="size-5 text-deep" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-medium text-ink-strong">{structure.nom}</p>
                    <p className="flex items-center gap-1 text-xs text-ink-muted">
                      <MapPinIcon className="size-3.5" aria-hidden="true" />
                      {[structure.ville, structure.pays ? PAYS_LABELS[structure.pays] : ''].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </div>
                <div className="mt-auto pt-4">
                  <Button size="sm" className="w-full gap-1.5" onClick={() => setWriting(structure)}>
                    <SendIcon className="size-4" aria-hidden="true" />
                    Écrire
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          {data?.results.length === 0 && (
            <EmptyState
              icon={Building2Icon}
              title="Aucune autre structure validée"
              description="Les structures de votre pays apparaîtront ici dès qu’elles seront validées par l’administration."
            />
          )}
        </TabsContent>

        <TabsContent value="discussions" className="mt-4">
          <DiscussionPanel
            selectedId={discussionId}
            onSelect={(id) => go({ d: id })}
            refreshKey={refreshKey}
            emptyHint="Écrivez à une structure de votre pays pour démarrer un échange."
          />
        </TabsContent>
      </Tabs>

      <Dialog open={Boolean(writing)} onOpenChange={(open) => !open && setWriting(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Écrire à {writing?.nom}</DialogTitle>
            <DialogDescription>Le message ouvre une discussion entre vos deux structures.</DialogDescription>
          </DialogHeader>
          <form onSubmit={send} className="flex flex-col gap-3">
            <Textarea
              rows={4}
              required
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Bonjour, nous accompagnons des transformateurs de produits locaux et souhaitons…"
              aria-label="Votre message"
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">Annuler</Button>
              </DialogClose>
              <Button type="submit" disabled={sending || !message.trim()} className="gap-1.5">
                <SendIcon className="size-4" aria-hidden="true" />
                {sending ? 'Envoi…' : 'Envoyer'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
