import { CompassIcon } from 'lucide-react'
import { useCallback, useMemo, useState, type ComponentProps, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

import { LoginDialogContext, useLoginDialog } from './login-dialog-context'
import { LoginForm } from './login-form'

interface LoginDialogProps {
  open: boolean
  /** Fermeture volontaire (croix, Échap, clic hors de la fenêtre). */
  onDismiss: () => void
  /** Connexion réussie ou départ vers une inscription. */
  onDone?: () => void
  from?: string
}

/** Fenêtre modale de connexion, aux couleurs du design system. */
export function LoginDialog({ open, onDismiss, onDone, from }: LoginDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onDismiss()}>
      <DialogContent className="max-h-[calc(100svh-2rem)] gap-0 overflow-y-auto rounded-card bg-card p-6 shadow-e4 ring-1 ring-border sm:max-w-[440px] sm:p-8">
        <DialogHeader className="mb-6 gap-0">
          <span className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary-700 text-white" aria-hidden="true">
            <CompassIcon className="size-5" />
          </span>
          <DialogTitle className="text-[22px] leading-7 font-bold tracking-tight text-ink-strong">Connexion</DialogTitle>
          <DialogDescription className="mt-1.5 text-sm text-ink-muted">
            Accédez à votre espace AgriBoussole.
          </DialogDescription>
        </DialogHeader>
        <LoginForm from={from} onDone={onDone} />
      </DialogContent>
    </Dialog>
  )
}

/** Rend la fenêtre de connexion disponible pour toute la partie publique du site. */
export function LoginDialogProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<{ from?: string } | null>(null)
  const openLogin = useCallback((options?: { from?: string }) => setRequest(options ?? {}), [])
  const close = useCallback(() => setRequest(null), [])
  const api = useMemo(() => ({ openLogin }), [openLogin])

  return (
    <LoginDialogContext.Provider value={api}>
      {children}
      <LoginDialog open={request !== null} onDismiss={close} onDone={close} from={request?.from} />
    </LoginDialogContext.Provider>
  )
}

/**
 * Lien « Connexion » : ouvre la fenêtre modale sur place quand c'est possible,
 * sinon (nouvel onglet, pas de fournisseur) mène à la route /connexion.
 */
export function LoginLink({ onClick, ...props }: Omit<ComponentProps<typeof Link>, 'to'>) {
  const dialog = useLoginDialog()

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    if (!dialog || event.defaultPrevented) return
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    dialog.openLogin()
  }

  return <Link to="/connexion" onClick={handleClick} {...props} />
}
