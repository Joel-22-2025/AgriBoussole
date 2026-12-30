import { CheckIcon, SearchIcon, SendIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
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
import { Textarea } from '@/components/ui/textarea'
import { InitialAvatar } from '@/features/dashboard/components/saei-widgets'
import { fetchSaeiEntrepreneurs } from '@/lib/api/engagement'
import { getApiError } from '@/lib/api/errors'
import { attribuerFormation } from '@/lib/api/formations'
import { PAYS_LABELS, PHASE_LABELS } from '@/lib/api/types'
import { useAsync } from '@/lib/use-async'
import { cn, mediaUrl } from '@/lib/utils'

/** Sélection d'entrepreneurs à qui attribuer une formation, avec échéance facultative. */
export function AttribuerDialog({
  open,
  onOpenChange,
  formationId,
  formationTitre,
  dejaAttribues,
  onDone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  formationId: number
  formationTitre: string
  dejaAttribues: Set<number>
  onDone: () => void
}) {
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [echeance, setEcheance] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(search.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [search])

  const { data, loading } = useAsync(() => fetchSaeiEntrepreneurs({ search: debounced }), [debounced])

  function toggle(id: number) {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function submit() {
    setSending(true)
    try {
      const result = await attribuerFormation(formationId, {
        entrepreneur_ids: [...selected],
        echeance: echeance || null,
        message: message.trim(),
      })
      toast.success(`Formation attribuée à ${result.attribues.length} entrepreneur(s). Ils ont été notifiés.`)
      onDone()
      onOpenChange(false)
    } catch (cause) {
      toast.error(getApiError(cause).message)
    } finally {
      setSending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Attribuer la formation</DialogTitle>
          <DialogDescription>
            « {formationTitre} » apparaîtra dans le tableau de bord des entrepreneurs choisis. Ils devront
            confirmer la lecture de chaque module.
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher un entrepreneur (nom, ville…)"
            aria-label="Rechercher un entrepreneur"
            className="pl-9"
          />
        </div>

        <ul className="max-h-72 divide-y divide-border overflow-y-auto rounded-field ring-1 ring-border" aria-label="Entrepreneurs">
          {loading && !data &&
            Array.from({ length: 4 }, (_, index) => (
              <li key={index} className="p-3">
                <Skeleton className="h-9 rounded-field" />
              </li>
            ))}
          {data?.results.length === 0 && <li className="p-4 text-center text-sm text-ink-muted">Aucun entrepreneur trouvé.</li>}
          {data?.results.map((entrepreneur) => {
            const checked = selected.has(entrepreneur.id)
            const already = dejaAttribues.has(entrepreneur.id)
            return (
              <li key={entrepreneur.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggle(entrepreneur.id)}
                  className={cn('flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-row', checked && 'bg-live/60')}
                >
                  <span
                    className={cn(
                      'flex size-5 shrink-0 items-center justify-center rounded-md border',
                      checked ? 'border-brand bg-brand text-white' : 'border-border bg-card',
                    )}
                    aria-hidden="true"
                  >
                    {checked && <CheckIcon className="size-3.5" />}
                  </span>
                  <InitialAvatar name={entrepreneur.nom} src={mediaUrl(entrepreneur.photo_profil)} className="size-8" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink-strong">{entrepreneur.nom}</span>
                    <span className="block truncate text-xs text-ink-muted">
                      {[entrepreneur.ville, PAYS_LABELS[entrepreneur.pays]].filter(Boolean).join(', ')}
                      {entrepreneur.phase && ` · ${PHASE_LABELS[entrepreneur.phase]}`}
                    </span>
                  </span>
                  {already && <span className="rounded-pill bg-row px-2 py-0.5 text-[11px] text-ink-muted">Déjà attribuée</span>}
                </button>
              </li>
            )
          })}
        </ul>

        <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-ink-muted">Échéance (facultatif)</span>
            <Input type="date" value={echeance} onChange={(event) => setEcheance(event.target.value)} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-ink-muted">Message (facultatif)</span>
            <Textarea rows={2} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ex. À suivre avant notre prochain atelier." />
          </label>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={sending}>
              Annuler
            </Button>
          </DialogClose>
          <Button type="button" disabled={sending || selected.size === 0} onClick={() => void submit()} className="gap-1.5">
            <SendIcon className="size-4" aria-hidden="true" />
            {sending ? 'Attribution…' : `Attribuer${selected.size ? ` (${selected.size})` : ''}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
