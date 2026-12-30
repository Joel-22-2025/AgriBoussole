import {
  BellIcon,
  BellOffIcon,
  CheckCheckIcon,
  FileInputIcon,
  MessageSquareIcon,
  MessageSquareReplyIcon,
  type LucideIcon,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/features/dashboard/components/page-header'
import { EmptyState } from '@/features/dashboard/components/saei-widgets'
import { getApiError } from '@/lib/api/errors'
import { fetchNotifications, markNotificationsRead } from '@/lib/api/engagement'
import type { ChatMessage } from '@/lib/api/types'
import { useAsync } from '@/lib/use-async'
import { cn, formatTime } from '@/lib/utils'

const TYPES: Record<ChatMessage['type_message'], { label: string; icon: LucideIcon }> = {
  CHAT: { label: 'Message', icon: MessageSquareIcon },
  NOTIFICATION: { label: 'Notification', icon: BellIcon },
  DEMANDE_INSERTION: { label: 'Demande d’insertion', icon: FileInputIcon },
}

/** Libellé du jour pour regrouper les notifications (« Aujourd’hui », « Hier », date). */
function dayLabel(value: string) {
  const date = new Date(value)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return 'Aujourd’hui'
  if (date.toDateString() === yesterday.toDateString()) return 'Hier'
  const label = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

function Notifications({ saei = false }: { saei?: boolean }) {
  const { data, loading, error, reload } = useAsync(fetchNotifications, [])
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [marking, setMarking] = useState(false)
  const messagesPath = saei ? '/saei/messages' : '/messages'

  const all = useMemo(() => data?.results ?? [], [data])
  const unread = all.filter((message) => !message.is_read).length
  const groups = useMemo(() => {
    const list = unreadOnly ? all.filter((message) => !message.is_read) : all
    const map = new Map<string, ChatMessage[]>()
    for (const message of list) {
      const key = dayLabel(message.created_at)
      map.set(key, [...(map.get(key) ?? []), message])
    }
    return [...map.entries()]
  }, [all, unreadOnly])

  async function handleReadAll() {
    setMarking(true)
    try {
      const result = await markNotificationsRead()
      toast.success(`${result.updated} notification(s) marquée(s) comme lue(s).`)
      await reload()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setMarking(false)
    }
  }

  return (
    <div className="content-container">
      <PageHeader
        eyebrow={saei ? 'Espace SAEI' : 'Entrepreneurs'}
        title="Notifications"
        description="Messages et demandes reçus sur la plateforme."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleReadAll()}
            disabled={unread === 0 || marking}
            className="gap-2"
          >
            <CheckCheckIcon className="size-4" />
            Tout marquer comme lu
          </Button>
        }
      />

      <div className="max-w-3xl">
        <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer les notifications">
          {[
            { value: false, label: 'Toutes', count: all.length },
            { value: true, label: 'Non lues', count: unread },
          ].map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={unreadOnly === option.value}
              onClick={() => setUnreadOnly(option.value)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs font-medium transition-colors',
                unreadOnly === option.value
                  ? 'border-deep bg-deep text-ink-deep'
                  : 'border-border bg-card text-ink-body hover:bg-row',
              )}
            >
              {option.label}
              <span className="tabular opacity-70">{option.count}</span>
            </button>
          ))}
        </div>

        {error && (
          <p className="mb-4 rounded-field bg-row px-4 py-3 text-sm text-ink-body" role="alert">
            {error}
          </p>
        )}

        {loading && !data && (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-24 rounded-card" />
            ))}
          </div>
        )}

        {data && groups.length === 0 && (
          <EmptyState
            icon={BellOffIcon}
            title={unreadOnly ? 'Tout est lu' : 'Aucune notification pour le moment'}
            description="Les messages et demandes adressés à votre compte apparaîtront ici."
          />
        )}

        <div className="flex flex-col gap-6">
          {groups.map(([day, messages]) => (
            <section key={day} aria-label={day}>
              <h2 className="mb-2 px-1 text-xs font-semibold tracking-wide text-ink-muted uppercase">{day}</h2>
              <ul className="overflow-hidden rounded-card bg-card shadow-card ring-1 ring-border">
                {messages.map((message) => {
                  const type = TYPES[message.type_message] ?? TYPES.NOTIFICATION
                  return (
                    <li
                      key={message.id}
                      className={cn(
                        'relative flex gap-3 border-b border-border p-4 last:border-b-0',
                        !message.is_read && 'bg-live/40',
                      )}
                    >
                      {!message.is_read && (
                        <span className="absolute top-0 bottom-0 left-0 w-1 bg-brand" aria-hidden="true" />
                      )}
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-row text-deep">
                        <type.icon className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <p className="text-sm font-medium text-ink-strong">{message.sender_name}</p>
                          <span className="text-[11px] text-ink-muted">· {type.label}</span>
                          {!message.is_read && <span className="sr-only">(non lu)</span>}
                          <span className="tabular ml-auto text-[11px] text-ink-muted">
                            {formatTime(message.created_at)}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-3 text-sm whitespace-pre-line text-ink-body">{message.content}</p>
                        <Link
                          to={`${messagesPath}?conversation=${message.conversation}`}
                          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-deep hover:underline"
                        >
                          <MessageSquareReplyIcon className="size-3.5" aria-hidden="true" />
                          Ouvrir la conversation
                        </Link>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

export function SaeiNotificationsPage() {
  return <Notifications saei />
}

export function EntrepreneurNotificationsPage() {
  return <Notifications />
}
