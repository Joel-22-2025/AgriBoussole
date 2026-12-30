import { HeartIcon, ImageIcon, MessageCircleIcon, SendIcon, TrendingUpIcon, TypeIcon, VideoIcon } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  addCommentaire,
  createIndicateur,
  fetchCommentaires,
  fetchIndicateurs,
  toggleLike,
} from '@/lib/api/engagement'
import type { Commentaire, Indicateur } from '@/lib/api/types'
import { getApiError } from '@/lib/api/errors'
import { useAsync } from '@/lib/use-async'
import { FileDrop } from '@/features/media/file-drop'
import { ImageView, VideoView } from '@/features/media/media-viewer'
import { cn, formatDate, mediaUrl } from '@/lib/utils'

const MEDIA_TYPES = [
  { value: 'TEXTE', label: 'Texte', icon: TypeIcon },
  { value: 'IMAGE', label: 'Image', icon: ImageIcon },
  { value: 'VIDEO', label: 'Vidéo', icon: VideoIcon },
] as const
type MediaType = (typeof MEDIA_TYPES)[number]['value']

interface IndicatorFeedProps {
  showCreate?: boolean
}

export function IndicatorFeed({ showCreate = false }: IndicatorFeedProps) {
  const { data, loading, error, reload } = useAsync(fetchIndicateurs, [])
  const [form, setForm] = useState<{ titre: string; contenu: string; type_media: MediaType }>({
    titre: '',
    contenu: '',
    type_media: 'TEXTE',
  })
  const [mediaError, setMediaError] = useState<string | null>(null)
  const [media, setMedia] = useState<File | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [openComments, setOpenComments] = useState<number | null>(null)
  const [comments, setComments] = useState<Record<number, Commentaire[]>>({})
  const [drafts, setDrafts] = useState<Record<number, string>>({})

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (form.type_media !== 'TEXTE' && !media) {
      setMediaError(form.type_media === 'IMAGE' ? 'Ajoutez l’image à publier.' : 'Ajoutez la vidéo à publier.')
      return
    }
    if (form.type_media === 'TEXTE' && !form.contenu.trim()) {
      toast.error('Rédigez le texte de l’indicateur.')
      return
    }
    setSaving(true)
    try {
      const payload = new FormData()
      payload.append('titre', form.titre)
      payload.append('contenu', form.contenu)
      payload.append('type_media', form.type_media)
      if (media && form.type_media !== 'TEXTE') payload.append('media', media)
      await createIndicateur(payload)
      toast.success('Indicateur publié.')
      setForm({ titre: '', contenu: '', type_media: 'TEXTE' })
      setMedia(null)
      setMediaError(null)
      setCreateOpen(false)
      await reload()
    } catch (cause) {
      const apiError = getApiError(cause)
      setMediaError(apiError.fieldErrors?.media?.[0] ?? null)
      toast.error(apiError.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleLike(indicateur: Indicateur) {
    try {
      await toggleLike(indicateur.id)
      await reload()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    }
  }

  async function handleToggleComments(indicateur: Indicateur) {
    if (openComments === indicateur.id) {
      setOpenComments(null)
      return
    }
    setOpenComments(indicateur.id)
    try {
      const result = await fetchCommentaires(indicateur.id)
      setComments((current) => ({ ...current, [indicateur.id]: result.results }))
    } catch {
      toast.error('Impossible de charger les commentaires.')
    }
  }

  async function handleComment(event: FormEvent<HTMLFormElement>, indicateur: Indicateur) {
    event.preventDefault()
    const contenu = (drafts[indicateur.id] ?? '').trim()
    if (!contenu) return
    try {
      const created = await addCommentaire(indicateur.id, contenu)
      setComments((current) => ({
        ...current,
        [indicateur.id]: [...(current[indicateur.id] ?? []), created],
      }))
      setDrafts((current) => ({ ...current, [indicateur.id]: '' }))
      await reload()
    } catch (cause) {
      toast.error(getApiError(cause).message)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {showCreate && (
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="w-fit gap-2">
              <TrendingUpIcon className="size-4" />
              Publier un indicateur
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Publier un indicateur</DialogTitle>
              <DialogDescription>
                Partagez un résultat sous forme de texte, d’image ou de vidéo avec les
                entrepreneurs de la plateforme.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="indicateur-titre" className="text-xs font-medium text-ink-muted">
                  Titre *
                </label>
                <Input
                  id="indicateur-titre"
                  required
                  className="mt-1"
                  value={form.titre}
                  onChange={(event) => setForm({ ...form, titre: event.target.value })}
                  placeholder="Ex. Taux d’insertion des jeunes accompagnés"
                />
              </div>
              <fieldset className="sm:col-span-2">
                <legend className="text-xs font-medium text-ink-muted">Format de l’indicateur</legend>
                <div className="mt-1 grid grid-cols-3 gap-2">
                  {MEDIA_TYPES.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={form.type_media === option.value}
                      onClick={() => {
                        setForm({ ...form, type_media: option.value })
                        setMedia(null)
                        setMediaError(null)
                      }}
                      className={cn(
                        'flex items-center justify-center gap-2 rounded-field border px-3 py-2.5 text-sm font-medium transition-colors',
                        form.type_media === option.value
                          ? 'border-brand bg-live text-deep ring-1 ring-brand'
                          : 'border-border bg-card text-ink-body hover:bg-row',
                      )}
                    >
                      <option.icon className="size-4" aria-hidden="true" />
                      {option.label}
                    </button>
                  ))}
                </div>
              </fieldset>
              {form.type_media !== 'TEXTE' && (
                <div className="sm:col-span-2">
                  <FileDrop
                    kind={form.type_media}
                    file={media}
                    onChange={(file) => {
                      setMedia(file)
                      if (file) setMediaError(null)
                    }}
                    error={mediaError}
                  />
                </div>
              )}
              <div className="sm:col-span-2">
                <label htmlFor="indicateur-contenu" className="text-xs font-medium text-ink-muted">
                  {form.type_media === 'TEXTE' ? 'Texte *' : 'Légende (facultatif)'}
                </label>
                <Textarea
                  id="indicateur-contenu"
                  required={form.type_media === 'TEXTE'}
                  rows={4}
                  className="mt-1"
                  value={form.contenu}
                  onChange={(event) => setForm({ ...form, contenu: event.target.value })}
                  placeholder="Présentez le résultat, la méthode et la période concernée…"
                />
              </div>
              <DialogFooter className="sm:col-span-2">
                <DialogClose asChild>
                  <Button type="button" variant="outline" disabled={saving}>Annuler</Button>
                </DialogClose>
                <Button type="submit" disabled={saving} className="gap-2">
                  <SendIcon className="size-4" />
                  {saving ? 'Publication…' : 'Publier'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {error && <p className="rounded-field bg-row px-4 py-3 text-sm text-ink-body">{error}</p>}
      {loading && !data && <p className="text-sm text-ink-muted">Chargement des indicateurs…</p>}
      {data?.results.length === 0 && (
        <Card>
          <CardContent className="py-10 text-center text-sm text-ink-muted">
            Aucun indicateur publié pour le moment.
          </CardContent>
        </Card>
      )}

      {data?.results.map((indicateur) => (
        <Card key={indicateur.id}>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <CardTitle className="text-base">{indicateur.titre}</CardTitle>
              <Badge variant="secondary" className="text-[10px]">
                {{ TEXTE: 'Texte', IMAGE: 'Image', VIDEO: 'Vidéo' }[indicateur.type_media] ?? indicateur.type_media}
              </Badge>
            </div>
            <p className="text-xs text-ink-muted">
              {indicateur.saei.nom_structure ?? indicateur.saei.nom_structure_demandee} ·{' '}
              {formatDate(indicateur.created_at)}
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="whitespace-pre-line text-sm leading-relaxed text-ink-body">
              {indicateur.contenu}
            </p>
            {indicateur.type_media === 'IMAGE' && mediaUrl(indicateur.media) && (
              <ImageView url={mediaUrl(indicateur.media) ?? ''} alt={indicateur.titre} />
            )}
            {indicateur.type_media === 'VIDEO' && mediaUrl(indicateur.media) && (
              <VideoView url={mediaUrl(indicateur.media) ?? ''} title={indicateur.titre} />
            )}
            {indicateur.type_media !== 'TEXTE' && !indicateur.media && (
              <p className="rounded-field bg-row px-3 py-2 text-xs text-ink-muted">
                Le {indicateur.type_media === 'IMAGE' ? 'visuel' : 'fichier vidéo'} de cet indicateur n’est plus disponible.
              </p>
            )}

            <div className="flex items-center gap-2 border-t border-border pt-3">
              <Button
                type="button"
                size="sm"
                variant={indicateur.liked_by_me ? 'default' : 'outline'}
                onClick={() => void handleLike(indicateur)}
                className="gap-1.5"
                aria-label={indicateur.liked_by_me ? 'Retirer le like' : 'Ajouter un like'}
              >
                <HeartIcon className="size-4" />
                {indicateur.likes_count}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void handleToggleComments(indicateur)}
                className="gap-1.5"
              >
                <MessageCircleIcon className="size-4" />
                {indicateur.commentaires.length}
              </Button>
            </div>

            {openComments === indicateur.id && (
              <div className="flex flex-col gap-3 rounded-field bg-row p-3">
                {(comments[indicateur.id] ?? indicateur.commentaires).map((commentaire) => (
                  <div key={commentaire.id} className="text-sm">
                    <p className="font-medium text-ink-strong">{commentaire.auteur}</p>
                    <p className="text-ink-body">{commentaire.contenu}</p>
                    <p className="text-[11px] text-ink-muted">{formatDate(commentaire.created_at)}</p>
                  </div>
                ))}
                {(comments[indicateur.id] ?? indicateur.commentaires).length === 0 && (
                  <p className="text-xs text-ink-muted">Soyez le premier à commenter.</p>
                )}
                <form onSubmit={(event) => handleComment(event, indicateur)} className="flex gap-2">
                  <Input
                    value={drafts[indicateur.id] ?? ''}
                    onChange={(event) =>
                      setDrafts((current) => ({ ...current, [indicateur.id]: event.target.value }))
                    }
                    placeholder="Ajouter un commentaire…"
                    aria-label="Votre commentaire"
                  />
                  <Button type="submit" size="icon" aria-label="Envoyer le commentaire">
                    <SendIcon className="size-4" />
                  </Button>
                </form>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
