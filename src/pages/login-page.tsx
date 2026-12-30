import { Navigate, useLocation, useNavigate } from 'react-router-dom'

import { LoginDialog } from '@/features/auth/login-dialog'
import { resolvePostAuthPath } from '@/features/auth/post-auth'
import { useAuth } from '@/features/auth/use-auth'
import { HomePage } from '@/pages/home-page'

interface LocationState {
  from?: string
}

/**
 * Route /connexion (liens directs, redirection d'une page protégée) :
 * la fenêtre de connexion s'ouvre par-dessus l'accueil ; la fermer ramène à l'accueil.
 */
export function LoginPage() {
  const { state } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as LocationState | null)?.from

  if (state.status === 'authenticated' && state.user) {
    return <Navigate to={resolvePostAuthPath(state.user, state.profile, from)} replace />
  }

  return (
    <>
      <HomePage />
      <LoginDialog open onDismiss={() => navigate('/', { replace: true })} from={from} />
    </>
  )
}
