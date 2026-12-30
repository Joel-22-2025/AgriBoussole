import { useLayoutEffect } from 'react'
import { Outlet, ScrollRestoration } from 'react-router-dom'

import { LoginDialogProvider } from '@/features/auth/login-dialog'
import { applyLegacyTheme, declareLegacyTheme } from '@/lib/legacy-theme'

import { AppFooter } from './app-footer'
import { BoussoleFab } from './boussole-fab'
import { PublicHeader } from './public-header'

export function PublicShell() {
  // Site public et espace entrepreneur : design system.
  declareLegacyTheme(false)
  useLayoutEffect(applyLegacyTheme, [])
  return (
    <LoginDialogProvider>
      <div className="flex min-h-svh flex-col bg-page">
        <PublicHeader />
        <main className="flex-1">
          <Outlet />
        </main>
        <AppFooter />
        <BoussoleFab />
        <ScrollRestoration />
      </div>
    </LoginDialogProvider>
  )
}
