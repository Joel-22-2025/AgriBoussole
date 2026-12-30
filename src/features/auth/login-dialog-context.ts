import { createContext, useContext } from 'react'

export interface LoginDialogApi {
  /** Ouvre la fenêtre de connexion par-dessus la page courante. */
  openLogin: (options?: { from?: string }) => void
}

export const LoginDialogContext = createContext<LoginDialogApi | null>(null)

/** `null` hors d'un `LoginDialogProvider` : on retombe alors sur la route /connexion. */
export function useLoginDialog() {
  return useContext(LoginDialogContext)
}
