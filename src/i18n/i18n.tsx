import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import {
  DEFAULT_LOCALE,
  isLocale,
  TRANSLATIONS,
  type Locale,
} from './translations'

const STORAGE_KEY = 'agriboussole.locale'
const ATTRIBUTES = ['placeholder', 'title', 'aria-label', 'alt'] as const

interface I18nContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: string, variables?: Record<string, string | number>) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

/** Rend les clés comparables malgré les apostrophes typographiques et les retours ligne. */
function normalize(value: string): string {
  return value
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/’/g, "'")
    .trim()
}

const normalizedDictionaries = Object.fromEntries(
  Object.entries(TRANSLATIONS).map(([locale, dictionary]) => [
    locale,
    Object.fromEntries(
      Object.entries(dictionary).map(([key, value]) => [normalize(key), value]),
    ),
  ]),
) as Record<Exclude<Locale, 'fr'>, Record<string, string>>

function lookup(raw: string, locale: Locale): string {
  if (locale === 'fr') return raw
  return normalizedDictionaries[locale][normalize(raw)] ?? raw
}

function interpolate(
  text: string,
  variables?: Record<string, string | number>,
): string {
  if (!variables) return text
  return text.replace(/\{\{(\w+)\}\}/g, (_match, name: string) =>
    String(variables[name] ?? ''),
  )
}

/** Contexte de langue, à placer une fois autour de l'application. */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return isLocale(stored) ? stored : DEFAULT_LOCALE
    } catch {
      return DEFAULT_LOCALE
    }
  })

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Stockage indisponible : le choix reste valable pour la session.
    }
  }, [])

  const t = useCallback(
    (key: string, variables?: Record<string, string | number>) =>
      interpolate(lookup(key, locale), variables),
    [locale],
  )

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const value = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useI18n doit être utilisé dans un I18nProvider.')
  }
  return context
}

/**
 * Pour chaque texte traduit, on garde le texte français d'origine et la
 * dernière valeur écrite par le traducteur. Si la valeur affichée diffère de
 * celle-ci, c'est React qui l'a remplacée : elle devient le nouvel original.
 * (Comparer avec la traduction dans la nouvelle langue ne suffit pas : lors
 * d'un changement de langue, l'ancienne traduction serait prise pour un
 * nouveau texte français et resterait affichée jusqu'au rechargement.)
 */
interface TranslationState {
  original: string
  applied: string
}

const textStates = new WeakMap<Text, TranslationState>()
const trackedTexts = new Set<Text>()
const attributeStates = new WeakMap<Element, Map<string, TranslationState>>()
const trackedElements = new Set<Element>()

/** Retourne la valeur à afficher et met à jour l'état mémorisé. */
function resolve(
  state: TranslationState | undefined,
  current: string,
  locale: Locale,
): TranslationState {
  const next = state ?? { original: current, applied: current }
  if (state && current !== state.applied) next.original = current
  next.applied = lookup(next.original, locale)
  return next
}

function translateText(node: Text, locale: Locale): void {
  const current = node.nodeValue ?? ''
  if (!current.trim()) return

  const state = resolve(textStates.get(node), current, locale)
  textStates.set(node, state)
  trackedTexts.add(node)

  if (node.nodeValue !== state.applied) node.nodeValue = state.applied
}

function translateAttributes(element: Element, locale: Locale): void {
  for (const attribute of ATTRIBUTES) {
    const current = element.getAttribute(attribute)
    if (current === null) continue

    let states = attributeStates.get(element)
    if (!states) {
      states = new Map<string, TranslationState>()
      attributeStates.set(element, states)
    }

    const state = resolve(states.get(attribute), current, locale)
    states.set(attribute, state)
    trackedElements.add(element)

    if (current !== state.applied) element.setAttribute(attribute, state.applied)
  }
}

function applyTranslations(locale: Locale): void {
  for (const node of trackedTexts) {
    if (!node.isConnected) {
      trackedTexts.delete(node)
      textStates.delete(node)
      continue
    }
    translateText(node, locale)
  }

  for (const element of trackedElements) {
    if (!element.isConnected) {
      trackedElements.delete(element)
      attributeStates.delete(element)
      continue
    }
    translateAttributes(element, locale)
  }

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  let node: Node | null
  while ((node = walker.nextNode())) {
    const parent = (node as Text).parentElement
    if (!parent || parent.closest('script, style, [data-i18n-ignore]')) continue
    translateText(node as Text, locale)
  }

  document
    .querySelectorAll<HTMLElement>('[placeholder], [title], [aria-label], [alt]')
    .forEach((element) => translateAttributes(element, locale))
}

/**
 * Applique les traductions au DOM existant, y compris aux textes écrits
 * directement dans les composants. Les textes non traduits restent en français.
 */
export function GlobalTranslator() {
  const { locale } = useI18n()

  useEffect(() => {
    let timer: number | undefined

    const run = () => applyTranslations(locale)
    const queue = () => {
      if (timer !== undefined) return
      timer = window.setTimeout(() => {
        timer = undefined
        run()
      }, 0)
    }

    const observer = new MutationObserver(queue)
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTRIBUTES],
    })

    run()

    return () => {
      observer.disconnect()
      if (timer !== undefined) window.clearTimeout(timer)
    }
  }, [locale])

  return null
}
