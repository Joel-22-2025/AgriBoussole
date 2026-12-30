/**
 * Formules d'abonnement, reprises du Business Model Canvas (rubrique « Revenus »).
 * Les montants sont en FCFA par mois. `soon` signale une fonctionnalité promise
 * par la formule mais pas encore livrée dans l'application.
 */
export type Audience = 'entrepreneur' | 'saei'

export interface PlanFeature {
  label: string
  included: boolean
  soon?: boolean
}

export interface Plan {
  id: string
  name: string
  tagline: string
  /** `null` = gratuit. */
  price: number | null
  recommended?: boolean
  features: PlanFeature[]
  cta: { label: string; to: string }
}

const ENTREPRENEUR_BASE: PlanFeature[] = [
  { label: 'Quiz de maturité en 7 phases', included: true },
  { label: 'Annuaire ciblé et recommandations de structures', included: true },
  { label: 'Messages aux SAEI et candidatures aux offres', included: true },
  { label: 'Interface en français, anglais, fon, wolof et diola', included: true },
  { label: 'Assistant Boussole IA (volume standard)', included: true },
]

const ENTREPRENEUR_PLUS: PlanFeature[] = [
  { label: 'Offres des SAEI reçues par e-mail et SMS', included: true, soon: true },
  { label: 'Volume accru d’échanges avec Boussole IA', included: true },
  { label: 'Accès aux profils d’autres entrepreneurs pour créer des coopératives', included: true, soon: true },
]

const SAEI_BASE: PlanFeature[] = [
  { label: 'Fiche visible par tous les entrepreneurs de l’annuaire', included: true },
  { label: 'Publication d’offres et réception de candidatures', included: true },
  { label: 'Messagerie avec les entrepreneurs', included: true },
  { label: 'Suivi de l’équipe, des offres et des indicateurs', included: true },
  { label: 'Assistant Boussole IA (volume standard)', included: true },
]

const SAEI_SEMI: PlanFeature[] = [
  { label: 'Ciblage d’entrepreneurs précis pour l’envoi de messages', included: true },
  { label: 'Espace de formation pour vos entrepreneurs', included: true },
]

const SAEI_PREMIUM: PlanFeature[] = [
  { label: 'Interconnexion avec les autres SAEI', included: true, soon: true },
  { label: 'Studio de création de contenu visuel', included: true },
  { label: 'Volume accru d’échanges avec Boussole IA', included: true },
]

const excluded = (features: PlanFeature[]) => features.map((feature) => ({ ...feature, included: false }))

export const PLANS: Record<Audience, Plan[]> = {
  entrepreneur: [
    {
      id: 'entrepreneur-gratuit',
      name: 'Essentiel',
      tagline: 'Pour situer votre projet et trouver la bonne structure.',
      price: null,
      features: [...ENTREPRENEUR_BASE, ...excluded(ENTREPRENEUR_PLUS)],
      cta: { label: 'Créer mon profil gratuit', to: '/inscription/entrepreneur' },
    },
    {
      id: 'entrepreneur-abonne',
      name: 'Entrepreneur+',
      tagline: 'Pour ne manquer aucune offre et échanger avec d’autres porteurs de projet.',
      price: 5000,
      recommended: true,
      features: [...ENTREPRENEUR_BASE, ...ENTREPRENEUR_PLUS],
      cta: { label: 'Souscrire', to: '/inscription/entrepreneur' },
    },
  ],
  saei: [
    {
      id: 'saei-visibilite',
      name: 'Visibilité',
      tagline: 'Pour être trouvée par les entrepreneurs et publier vos offres.',
      price: null,
      features: [...SAEI_BASE, ...excluded(SAEI_SEMI), ...excluded(SAEI_PREMIUM)],
      cta: { label: 'Demander l’accréditation', to: '/inscription/saei' },
    },
    {
      id: 'saei-semi-premium',
      name: 'Semi-premium',
      tagline: 'Pour cibler vos messages et former les entrepreneurs que vous suivez.',
      price: 20000,
      recommended: true,
      features: [...SAEI_BASE, ...SAEI_SEMI, ...excluded(SAEI_PREMIUM)],
      cta: { label: 'Souscrire', to: '/inscription/saei' },
    },
    {
      id: 'saei-premium',
      name: 'Premium',
      tagline: 'Pour travailler en réseau et produire vos propres contenus.',
      price: 30000,
      features: [...SAEI_BASE, ...SAEI_SEMI, ...SAEI_PREMIUM],
      cta: { label: 'Souscrire', to: '/inscription/saei' },
    },
  ],
}
