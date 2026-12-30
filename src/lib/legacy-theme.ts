import { useSyncExternalStore } from 'react'

/**
 * Thème d'origine (charte IIH d'avant le design system), réservé aux espaces
 * SAEI et super admin.
 *
 * Chaque coquille (AppShell, PublicShell) déclare son thème pendant son rendu,
 * avant ses enfants : les composants ui et les appels directs à
 * `buttonVariants()` lisent ainsi la bonne valeur dès le premier rendu. La
 * classe CSS `legacy-theme` est posée sur <body> pour que les fenêtres, menus
 * et toasts (rendus hors de la coquille) changent aussi de couleurs.
 */
let legacy = false
const listeners = new Set<() => void>()

/** À appeler pendant le rendu d'une coquille : n'avertit personne, ne touche pas au DOM. */
export function declareLegacyTheme(value: boolean): void {
  legacy = value
}

/** À appeler après le rendu (effet de mise en page) : met à jour <body> et les abonnés. */
export function applyLegacyTheme(): void {
  document.body.classList.toggle('legacy-theme', legacy)
  listeners.forEach((listener) => listener())
}

export function isLegacyTheme(): boolean {
  return legacy
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useLegacyTheme(): boolean {
  return useSyncExternalStore(subscribe, isLegacyTheme, () => false)
}
