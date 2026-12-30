import { ExternalLinkIcon } from 'lucide-react'

import { PHOTO_CREDITS } from '@/features/landing/content'

/**
 * Crédits des photos de la page d'accueil. Les licences Creative Commons (CC BY,
 * CC BY-SA) autorisent l'usage libre à condition de citer l'auteur, la licence
 * et la source : cette page en tient lieu, liée depuis le pied de page.
 */
export function CreditsPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
      <h1 className="text-[28px] leading-9 font-bold sm:text-[32px] sm:leading-10">Crédits photos</h1>
      <p className="mt-3 text-sm leading-6 text-ink-muted">
        Photos issues de Wikimedia Commons, utilisées sous licence Creative Commons et redimensionnées pour le site.
      </p>
      <ul className="mt-8 divide-y divide-border rounded-card bg-card ring-1 ring-border">
        {PHOTO_CREDITS.map((credit) => (
          <li key={credit.url} className="flex flex-col gap-1 p-5 sm:flex-row sm:items-center sm:justify-between">
            <span>
              <span className="block font-semibold text-ink-strong">{credit.work}</span>
              <span className="text-sm text-ink-muted">
                {credit.author} · {credit.license}
              </span>
            </span>
            <a
              href={credit.url}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 underline-offset-4 hover:underline"
            >
              Voir la source
              <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
