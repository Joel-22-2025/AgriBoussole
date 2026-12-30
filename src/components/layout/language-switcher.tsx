import { ChevronDownIcon } from 'lucide-react'

import { CountryFlag } from '@/components/country-flag'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useI18n } from '@/i18n/i18n'
import { isLocale, LOCALES } from '@/i18n/translations'
import { cn } from '@/lib/utils'

interface LanguageSwitcherProps {
  className?: string
}

/**
 * Sélecteur de langue : chaque langue est associée au drapeau du pays où elle est parlée
 * (fon → Bénin, wolof et diola → Sénégal). Les noms des langues ne sont jamais traduits
 * (`data-i18n-ignore`) pour que chacun retrouve la sienne.
 */
export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useI18n()
  const current = LOCALES.find((option) => option.code === locale) ?? LOCALES[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`${t('Choisir la langue')} (${current.nativeLabel})`}
          className={cn('h-9 gap-1.5 px-2 text-ink-muted', className)}
        >
          {/* Enveloppe dimensionnée : les boutons forcent leurs SVG sans « size-* » à 16 × 16. */}
          <span className="flex h-3.5 w-5 shrink-0">
            <CountryFlag pays={current.flag} className="size-full" />
          </span>
          <span className="text-xs font-semibold uppercase" data-i18n-ignore>
            {current.code}
          </span>
          <ChevronDownIcon className="size-3.5 opacity-60" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel>{t('Langue')}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={locale} onValueChange={(value) => isLocale(value) && setLocale(value)}>
          {LOCALES.map((option) => (
            <DropdownMenuRadioItem
              key={option.code}
              value={option.code}
              lang={option.code}
              className="gap-3 py-2 pr-8 pl-2"
              data-i18n-ignore
            >
              <span className="flex h-4 w-6 shrink-0">
                <CountryFlag pays={option.flag} className="size-full" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-medium text-ink-strong">{option.nativeLabel}</span>
                <span className="truncate text-xs text-ink-muted">{option.region}</span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
