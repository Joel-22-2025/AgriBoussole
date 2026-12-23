import { CloudOffIcon, RotateCwIcon } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'

/**
 * Affiché quand la session ne peut pas être vérifiée (hors ligne ou serveur
 * indisponible). La session est conservée : il suffit de réessayer.
 */
export function ServerUnavailable({ onRetry }: { onRetry: () => Promise<void> }) {
  const [retrying, setRetrying] = useState(false)
  const offline = typeof navigator !== 'undefined' && !navigator.onLine

  async function retry() {
    setRetrying(true)
    try {
      await onRetry()
    } finally {
      setRetrying(false)
    }
  }

  return (
    <div className="flex min-h-[60svh] flex-col items-center justify-center gap-4 px-6 text-center" role="alert">
      <span className="flex size-14 items-center justify-center rounded-full bg-row text-deep">
        <CloudOffIcon className="size-7" aria-hidden="true" />
      </span>
      <div className="max-w-sm">
        <h1 className="text-lg font-semibold text-ink-strong">
          {offline ? 'Vous êtes hors ligne' : 'Serveur momentanément indisponible'}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {offline
            ? 'Vérifiez votre connexion internet, puis réessayez. Votre session est conservée.'
            : 'Le serveur ne répond pas pour le moment. Votre session est conservée : réessayez dans quelques instants.'}
        </p>
      </div>
      <Button onClick={() => void retry()} disabled={retrying}>
        <RotateCwIcon className={retrying ? 'size-4 animate-spin' : 'size-4'} aria-hidden="true" />
        {retrying ? 'Connexion…' : 'Réessayer'}
      </Button>
    </div>
  )
}
