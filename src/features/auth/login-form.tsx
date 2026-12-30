import { zodResolver } from '@hookform/resolvers/zod'
import { EyeIcon, EyeOffIcon, LogInIcon } from 'lucide-react'
import { useState } from 'react'
import { useForm, type FieldErrors } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

import { resolvePostAuthPath } from './post-auth'
import { useAuth } from './use-auth'

const loginSchema = z.object({
  email: z.string().min(1, 'L’adresse email est obligatoire.').email('Adresse email invalide.'),
  password: z.string().min(1, 'Le mot de passe est obligatoire.'),
})

type LoginValues = z.infer<typeof loginSchema>

interface LoginFormProps {
  /** Page demandée avant la connexion (redirection d'une route protégée). */
  from?: string
  /** Appelé après une connexion réussie, ou quand on part vers une inscription. */
  onDone?: () => void
}

/** Formulaire de connexion, affiché dans la fenêtre modale. */
export function LoginForm({ from, onDone }: LoginFormProps) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  /** Champs vides ou mal remplis : un seul toast, le premier problème rencontré. */
  function onInvalid(fieldErrors: FieldErrors<LoginValues>) {
    const message = fieldErrors.email?.message ?? fieldErrors.password?.message
    if (message) toast.error(message, { id: 'login-error' })
  }

  async function onSubmit(values: LoginValues) {
    const result = await login(values.email, values.password)
    if (result.ok) {
      toast.success('Connexion réussie.')
      onDone?.()
      navigate(resolvePostAuthPath(result.user, result.profile, from), { replace: true })
      return
    }

    // Erreurs serveur affichées en toast (le même identifiant remplace le précédent).
    toast.error(result.status === 'PENDING' ? 'Compte en attente de validation' : 'Connexion impossible', {
      id: 'login-error',
      description: result.error,
    })

    for (const [field, messages] of Object.entries(result.fieldErrors)) {
      if (field === 'email' || field === 'password') {
        setError(field, { type: 'server', message: messages.join(' ') })
      }
    }
  }

  const linkClass = 'font-semibold text-primary-700 underline-offset-4 hover:text-primary-800 hover:underline'

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate>
        <FieldGroup>
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="login-email">Adresse email</FieldLabel>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="vous@exemple.com"
              aria-invalid={Boolean(errors.email)}
              {...register('email')}
            />
          </Field>

          <Field data-invalid={Boolean(errors.password)}>
            <FieldLabel htmlFor="login-password">Mot de passe</FieldLabel>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className="pr-11"
                aria-invalid={Boolean(errors.password)}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-field text-ink-muted transition-colors hover:text-ink-strong"
              >
                {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
              </button>
            </div>
          </Field>

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            <LogInIcon className="size-4" aria-hidden="true" />
            {isSubmitting ? 'Connexion…' : 'Se connecter'}
          </Button>
        </FieldGroup>
      </form>

      <div className="mt-6 flex flex-col gap-1.5 border-t border-border pt-5 text-sm text-ink-muted">
        <p>
          Pas encore de compte ?{' '}
          <Link to="/inscription/entrepreneur" onClick={onDone} className={linkClass}>
            Créer un profil entrepreneur
          </Link>
        </p>
        <p>
          Vous représentez une SAEI ?{' '}
          <Link to="/inscription/saei" onClick={onDone} className={linkClass}>
            Demander une accréditation
          </Link>
        </p>
      </div>
    </>
  )
}
