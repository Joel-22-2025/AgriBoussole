import { ArrowLeftIcon, LogOutIcon, MessagesSquareIcon, SendIcon, UsersRoundIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { EmptyState, InitialAvatar } from '@/features/dashboard/components/saei-widgets'
import { timeAgo } from '@/features/dashboard/saei-status'
import { getApiError } from '@/lib/api/errors'
import {
  fetchDiscussionMessages,
  fetchDiscussions,
  leaveGroup,
  sendDiscussionMessage,
  type Discussion,
  type MessageDiscussion,
} from '@/lib/api/reseau'
import { PAYS_LABELS } from '@/lib/api/types'
import { cn, formatTime, mediaUrl } from '@/lib/utils'

function dayKey(value: string) {
  const date = new Date(value)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return 'Aujourd’hui'
  if (date.toDateString() === yesterday.toDateString()) return 'Hier'
  return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
}

function DiscussionAvatar({ discussion, className }: { discussion: Discussion; className?: string }) {
  if (discussion.type === 'GROUPE') {
    return (
      <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full bg-deep text-ink-deep', className)}>
        <UsersRoundIcon className="size-4" aria-hidden="true" />
      </span>
    )
  }
  return (
    <InitialAvatar
      name={discussion.titre}
      src={mediaUrl(discussion.interlocuteur?.photo)}
      className={cn('size-10', className)}
    />
  )
}

/**
 * Messagerie du réseau : liste des discussions + fil sélectionné.
 * Rafraîchissement par interrogation périodique (pas de WebSocket côté backend).
 */
export function DiscussionPanel({
  selectedId,
  onSelect,
  emptyHint,
  refreshKey = 0,
}: {
  selectedId: number | null
  onSelect: (id: number | null) => void
  emptyHint: string
  refreshKey?: number
}) {
  const [discussions, setDiscussions] = useState<Discussion[] | null>(null)
  const [messages, setMessages] = useState<MessageDiscussion[]>([])
  const [loadingThread, setLoadingThread] = useState(false)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const lastId = useRef<number | undefined>(undefined)
  const bottomRef = useRef<HTMLDivElement>(null)

  const loadList = useCallback(async () => {
    try {
      setDiscussions(await fetchDiscussions())
    } catch (cause) {
      toast.error(getApiError(cause).message)
      setDiscussions((current) => current ?? [])
    }
  }, [])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- synchronise la liste avec le serveur
    void loadList()
    const timer = window.setInterval(() => void loadList(), 20_000)
    return () => window.clearInterval(timer)
  }, [loadList, refreshKey])

  // Chargement du fil puis interrogation des nouveaux messages toutes les 5 s.
  useEffect(() => {
    if (!selectedId) return
    let active = true
    lastId.current = undefined
    // oxlint-disable-next-line react/set-state-in-effect -- réinitialise le fil avant la requête réseau
    setMessages([])
    setLoadingThread(true)
    fetchDiscussionMessages(selectedId)
      .then((result) => {
        if (!active) return
        setMessages(result)
        lastId.current = result.at(-1)?.id
        setDiscussions((current) => current?.map((item) => (item.id === selectedId ? { ...item, non_lus: 0 } : item)) ?? current)
      })
      .catch((cause) => toast.error(getApiError(cause).message))
      .finally(() => active && setLoadingThread(false))

    const timer = window.setInterval(async () => {
      try {
        const fresh = await fetchDiscussionMessages(selectedId, lastId.current)
        if (active && fresh.length) {
          setMessages((current) => [...current, ...fresh.filter((m) => !current.some((c) => c.id === m.id))])
          lastId.current = fresh.at(-1)?.id
        }
      } catch {
        // silencieux : nouvelle tentative au prochain tour
      }
    }, 5_000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [selectedId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length])

  const selected = discussions?.find((item) => item.id === selectedId) ?? null

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = draft.trim()
    if (!selectedId || !content) return
    setSending(true)
    try {
      const message = await sendDiscussionMessage(selectedId, content)
      setMessages((current) => [...current, message])
      lastId.current = message.id
      setDraft('')
      void loadList()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setSending(false)
    }
  }

  async function handleLeave() {
    if (!selected || !window.confirm(`Quitter le groupe « ${selected.nom} » ?`)) return
    try {
      await leaveGroup(selected.id)
      toast.success('Vous avez quitté le groupe.')
      onSelect(null)
      void loadList()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    }
  }

  // Regroupe les messages par jour.
  const groups: Array<[string, MessageDiscussion[]]> = []
  for (const message of messages) {
    const key = dayKey(message.created_at)
    const last = groups.at(-1)
    if (last && last[0] === key) last[1].push(message)
    else groups.push([key, [message]])
  }

  return (
    <div className="grid h-[min(720px,calc(100svh-180px))] min-h-[460px] overflow-hidden rounded-card bg-card shadow-card ring-1 ring-border lg:grid-cols-[320px_minmax(0,1fr)]">
      {/* Liste */}
      <aside className={cn('flex min-h-0 flex-col border-border lg:border-r', selectedId && 'hidden lg:flex')}>
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold text-ink-strong">Discussions</h2>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {discussions === null &&
            Array.from({ length: 5 }, (_, index) => (
              <li key={index} className="px-4 py-3">
                <Skeleton className="h-11 rounded-field" />
              </li>
            ))}
          {discussions?.length === 0 && (
            <li className="p-4">
              <EmptyState icon={MessagesSquareIcon} title="Aucune discussion" description={emptyHint} />
            </li>
          )}
          {discussions?.map((discussion) => (
            <li key={discussion.id}>
              <button
                type="button"
                onClick={() => onSelect(discussion.id)}
                aria-current={discussion.id === selectedId ? 'true' : undefined}
                className={cn(
                  'flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-row',
                  discussion.id === selectedId && 'bg-live/60',
                )}
              >
                <DiscussionAvatar discussion={discussion} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium text-ink-strong">{discussion.titre}</span>
                    {discussion.dernier_message && (
                      <span className="ml-auto shrink-0 text-[11px] text-ink-muted">
                        {timeAgo(discussion.dernier_message.created_at)}
                      </span>
                    )}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className={cn('truncate text-xs', discussion.non_lus ? 'font-medium text-ink-strong' : 'text-ink-muted')}>
                      {discussion.dernier_message
                        ? `${discussion.dernier_message.est_moi ? 'Vous : ' : discussion.type === 'GROUPE' ? `${discussion.dernier_message.sender_nom} : ` : ''}${discussion.dernier_message.content}`
                        : discussion.type === 'GROUPE'
                          ? `${discussion.membres_count} membre(s)`
                          : 'Démarrez la conversation'}
                    </span>
                    {discussion.non_lus > 0 && (
                      <span className="tabular ml-auto rounded-pill bg-brand px-1.5 text-[10px] font-semibold text-white">
                        {discussion.non_lus}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* Fil */}
      <section className={cn('flex min-h-0 flex-col', !selectedId && 'hidden lg:flex')} aria-label="Conversation">
        {!selected ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <EmptyState
              icon={MessagesSquareIcon}
              title={selectedId && discussions ? 'Discussion introuvable' : 'Sélectionnez une discussion'}
              description="Vos échanges s’affichent ici."
            />
          </div>
        ) : (
          <>
            <header className="flex items-center gap-3 border-b border-border px-4 py-3">
              <Button variant="ghost" size="icon-sm" className="lg:hidden" onClick={() => onSelect(null)} aria-label="Retour aux discussions">
                <ArrowLeftIcon className="size-4" />
              </Button>
              <DiscussionAvatar discussion={selected} className="size-9" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink-strong">{selected.titre}</p>
                <p className="truncate text-xs text-ink-muted">
                  {selected.type === 'GROUPE'
                    ? `${selected.membres_count} membre(s) · ${selected.est_ouvert ? 'groupe ouvert' : 'sur invitation'}`
                    : [selected.interlocuteur?.ville, selected.interlocuteur?.pays ? PAYS_LABELS[selected.interlocuteur.pays] : '']
                        .filter(Boolean)
                        .join(', ')}
                </p>
              </div>
              {selected.type === 'GROUPE' && (
                <Button variant="ghost" size="sm" className="gap-1.5 text-ink-muted" onClick={() => void handleLeave()}>
                  <LogOutIcon className="size-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Quitter</span>
                </Button>
              )}
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto bg-row/50 px-4 py-4" aria-live="polite">
              {loadingThread && <Skeleton className="h-16 w-2/3 rounded-field" />}
              {!loadingThread && messages.length === 0 && (
                <p className="py-10 text-center text-sm text-ink-muted">Aucun message. Écrivez le premier !</p>
              )}
              {groups.map(([day, items]) => (
                <div key={day} className="mb-3">
                  <p className="my-3 text-center text-[11px] font-medium text-ink-muted">{day}</p>
                  <ul className="flex flex-col gap-1.5">
                    {items.map((message) => (
                      <li key={message.id} className={cn('flex', message.est_moi ? 'justify-end' : 'justify-start')}>
                        <div
                          className={cn(
                            'max-w-[78%] rounded-2xl px-3.5 py-2 text-sm shadow-sm',
                            message.est_moi ? 'rounded-br-md bg-deep text-ink-deep' : 'rounded-bl-md bg-card text-ink-body ring-1 ring-border',
                          )}
                        >
                          {selected.type === 'GROUPE' && !message.est_moi && (
                            <p className="mb-0.5 text-[11px] font-semibold text-deep">{message.sender_nom}</p>
                          )}
                          <p className="break-words whitespace-pre-line">{message.content}</p>
                          <p className={cn('mt-0.5 text-right text-[10px]', message.est_moi ? 'text-ink-deep-muted' : 'text-ink-muted')}>
                            {formatTime(message.created_at)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSend} className="flex items-end gap-2 border-t border-border p-3">
              <Textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    event.currentTarget.form?.requestSubmit()
                  }
                }}
                rows={1}
                placeholder="Écrire un message… (Entrée pour envoyer)"
                aria-label="Votre message"
                className="max-h-32 min-h-10 resize-none"
              />
              <Button type="submit" size="icon" disabled={sending || !draft.trim()} aria-label="Envoyer">
                <SendIcon className="size-4" />
              </Button>
            </form>
          </>
        )}
      </section>
    </div>
  )
}
