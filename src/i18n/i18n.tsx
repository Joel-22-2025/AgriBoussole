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
import { SITE_PATTERNS, SITE_TRANSLATIONS } from './translations-site'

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
      Object.entries({ ...dictionary, ...SITE_TRANSLATIONS[locale as Exclude<Locale, 'fr'>] }).map(
        ([key, value]) => [normalize(key), value],
      ),
    ),
  ]),
) as Record<Exclude<Locale, 'fr'>, Record<string, string>>

function lookup(raw: string, locale: Locale): string {
  if (locale === 'fr') return raw
  const key = normalize(raw)
  const exact = normalizedDictionaries[locale][key]
  if (exact !== undefined) return exact
  // Textes avec une partie variable (nombre, pays) : motifs dédiés.
  for (const [pattern, replacement] of SITE_PATTERNS[locale] ?? []) {
    const match = key.match(pattern)
    if (match) {
      return replacement.replace(/\$(\d)/g, (_all, index: string) => {
        const part = match[Number(index)] ?? ''
        return normalizedDictionaries[locale][part] ?? part
      })
    }
  }
  return raw
}

/**
 * Variante pour le DOM : garde les espaces de début et de fin du nœud
 * (« Pas encore de compte ? » suivi d'un lien ne doit pas se coller au lien).
 */
function lookupPreservingSpace(raw: string, locale: Locale): string {
  const translated = lookup(raw, locale)
  if (translated === raw) return raw
  const leading = raw.match(/^\s*/)?.[0] ?? ''
  const trailing = raw.match(/\s*$/)?.[0] ?? ''
  return `${leading}${translated.trim()}${trailing}`
}

/** Zones à ne jamais traduire : code, styles, noms de langues, marques. */
const IGNORED = 'script, style, noscript, [data-i18n-ignore], [translate="no"]'

function isIgnored(element: Element | null): boolean {
  return !element || element.closest(IGNORED) !== null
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

/** Correspondance entre les codes de langue du navigateur et ceux du site. */
const BROWSER_LOCALES: Record<string, Locale> = { fr: 'fr', en: 'en', fon: 'fon', fo: 'fon', wo: 'wo', dyo: 'dyo' }

/**
 * Langue de départ : le choix mémorisé s'il existe, sinon la première langue
 * du navigateur que le site sait afficher, sinon le français.
 */
function initialLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isLocale(stored)) return stored
  } catch {
    // Stockage indisponible : on se fie au navigateur.
  }
  const preferred = typeof navigator === 'undefined' ? [] : (navigator.languages ?? [navigator.language])
  for (const tag of preferred) {
    const match = BROWSER_LOCALES[tag.toLowerCase().split('-')[0]]
    if (match) return match
  }
  return DEFAULT_LOCALE
}

/** Contexte de langue, à placer une fois autour de l'application. */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Stockage indisponible : le choix reste valable pour la session.
    }
  }, [])

  // Un changement de langue dans un autre onglet s'applique aussi à celui-ci.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && isLocale(event.newValue)) setLocaleState(event.newValue)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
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
  next.applied = lookupPreservingSpace(next.original, locale)
  return next
}

function translateText(node: Text, locale: Locale): void {
  const current = node.nodeValue ?? ''
  if (!current.trim() || isIgnored(node.parentElement)) return

  const state = resolve(textStates.get(node), current, locale)
  textStates.set(node, state)
  trackedTexts.add(node)

  if (node.nodeValue !== state.applied) node.nodeValue = state.applied
}

function translateAttributes(element: Element, locale: Locale): void {
  if (isIgnored(element)) return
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

/** Traduit un nœud ajouté ou modifié, et tout ce qu'il contient. */
function translateSubtree(root: Node, locale: Locale): void {
  if (root.nodeType === Node.TEXT_NODE) {
    translateText(root as Text, locale)
    return
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return
  const element = root as Element
  if (isIgnored(element)) return

  translateAttributes(element, locale)
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.nodeType === Node.ELEMENT_NODE && (node as Element).matches(IGNORED)
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  })
  let node: Node | null
  while ((node = walker.nextNode())) {
    if (node.nodeType === Node.TEXT_NODE) translateText(node as Text, locale)
    else translateAttributes(node as Element, locale)
  }
}

/** Passage complet : au démarrage et à chaque changement de langue. */
function applyTranslations(locale: Locale): void {
  for (const node of trackedTexts) {
    if (!node.isConnected) {
      trackedTexts.delete(node)
      textStates.delete(node)
    }
  }
  for (const element of trackedElements) {
    if (!element.isConnected) {
      trackedElements.delete(element)
      attributeStates.delete(element)
    }
  }
  translateSubtree(document.body, locale)
}

/**
 * Applique les traductions au DOM, y compris aux textes écrits directement
 * dans les composants. Après le passage complet, seuls les nœuds ajoutés ou
 * modifiés sont retraduits (un compteur animé ne relance plus tout le document).
 * Les textes absents des dictionnaires restent en français.
 */
export function GlobalTranslator() {
  const { locale } = useI18n()

  useEffect(() => {
    const pending = new Set<Node>()
    let timer: number | undefined

    const flush = () => {
      timer = undefined
      for (const node of pending) if (node.isConnected) translateSubtree(node, locale)
      pending.clear()
    }

    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === 'childList') record.addedNodes.forEach((node) => pending.add(node))
        else pending.add(record.target)
      }
      if (timer === undefined) timer = window.setTimeout(flush, 0)
    })
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTRIBUTES],
    })

    applyTranslations(locale)

    return () => {
      observer.disconnect()
      if (timer !== undefined) window.clearTimeout(timer)
    }
  }, [locale])

  return null
}
