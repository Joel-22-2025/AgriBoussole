import {
  BadgeCheckIcon,
  BanknoteIcon,
  CompassIcon,
  LightbulbIcon,
  MessagesSquareIcon,
  RocketIcon,
  TrendingUpIcon,
  UserRoundPlusIcon,
  type LucideIcon,
} from 'lucide-react'

import cultivateur from '@/assets/landing/cultivateur.jpg'
import hero from '@/assets/landing/hero-productrice-mais.jpg'
import maraichage from '@/assets/landing/maraichage.jpg'

export const IMAGES = { hero, maraichage, cultivateur }


export interface NeedEntry {
  icon: LucideIcon
  title: string
  description: string
  to: string
  cta: string
}

/** « Par où commencer ? » : liens directs vers l'annuaire déjà filtré. */
export const NEEDS: NeedEntry[] = [
  {
    icon: LightbulbIcon,
    title: 'Je lance mon projet',
    description: 'Passer de l’idée à un projet structuré, avec des structures qui accompagnent l’idéation.',
    to: '/structures?stade=Id%C3%A9ation',
    cta: 'Structures pour démarrer',
  },
  {
    icon: RocketIcon,
    title: 'Je veux être incubé',
    description: 'Rejoindre un incubateur pour tester son offre, se former et trouver ses premiers clients.',
    to: '/structures?typologie=Incubateur',
    cta: 'Voir les incubateurs',
  },
  {
    icon: BanknoteIcon,
    title: 'Je cherche un financement',
    description: 'Identifier les structures qui financent ou préparent aux financements agricoles.',
    to: '/structures?typologie=Financement',
    cta: 'Voir les financeurs',
  },
  {
    icon: TrendingUpIcon,
    title: 'Je développe mon activité',
    description: 'Changer d’échelle : accélération, appui technique, accès aux marchés.',
    to: '/structures?stade=Croissance',
    cta: 'Accompagnement croissance',
  },
]

export interface Step {
  icon: LucideIcon
  title: string
  description: string
}

export const STEPS: Step[] = [
  {
    icon: UserRoundPlusIcon,
    title: 'Créez votre profil',
    description: 'Pays, ville, filière et type de profil : quelques minutes suffisent.',
  },
  {
    icon: CompassIcon,
    title: 'Identifiez votre phase',
    description: 'Un quiz de 7 questions situe votre projet parmi 7 phases de maturité.',
  },
  {
    icon: BadgeCheckIcon,
    title: 'Recevez vos recommandations',
    description: 'Les structures de votre pays, classées selon votre ville et votre phase.',
  },
  {
    icon: MessagesSquareIcon,
    title: 'Avancez avec les SAEI',
    description: 'Postulez aux offres, suivez des formations et échangez par messagerie.',
  },
]

export interface FaqEntry {
  id: string
  question: string
  answer: string
}

export const FAQ: FaqEntry[] = [
  {
    id: 'saei',
    question: 'Qu’est-ce qu’une SAEI ?',
    answer:
      'Une Structure d’Accompagnement à l’Entrepreneuriat et à l’Innovation : incubateur, accélérateur, structure d’appui technique, de financement, de recherche ou réseau d’entrepreneurs. AgriBoussole les réunit dans un annuaire unique pour le Bénin, le Sénégal et la Côte d’Ivoire.',
  },
  {
    id: 'gratuit',
    question: 'L’inscription est-elle gratuite pour les entrepreneurs ?',
    answer:
      'Oui. Créer votre profil, identifier votre phase, consulter l’annuaire et contacter une structure ne vous coûte rien.',
  },
  {
    id: 'orientation',
    question: 'Comment AgriBoussole choisit-il les structures recommandées ?',
    answer:
      'Après votre inscription, un quiz de 7 questions évalue la maturité de votre projet et vous situe parmi 7 phases. Les structures de votre pays vous sont alors proposées en tenant compte de votre ville et de votre phase. Vous pouvez refaire le quiz à tout moment.',
  },
  {
    id: 'rejoindre',
    question: 'Comment une structure d’accompagnement peut-elle rejoindre la plateforme ?',
    answer:
      'Remplissez le formulaire « Devenir une SAEI » en joignant, si possible, un justificatif. L’équipe d’administration vérifie la demande ; une fois validée, vous accédez à votre espace pour publier offres, formations et contenus.',
  },
  {
    id: 'mobile',
    question: 'Puis-je utiliser AgriBoussole sur mon téléphone ?',
    answer:
      'Oui. AgriBoussole s’installe comme une application depuis le menu de votre navigateur, sans passer par un magasin d’applications. Les pages déjà consultées, comme l’annuaire, restent accessibles quand la connexion est faible.',
  },
]

/** Crédits obligatoires (licences CC BY / CC BY-SA, images redimensionnées). */
export const PHOTO_CREDITS = [
  {
    author: 'SYLLA Cheick 225',
    license: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:La_paysanne_et_sa_bassine_de_ma%C3%AFs.jpg',
    work: 'La paysanne et sa bassine de maïs',
  },
  {
    author: 'SuSanA Secretariat',
    license: 'CC BY 2.0',
    url: 'https://commons.wikimedia.org/wiki/File:Area_for_vegetable_gardening_(5817164893).jpg',
    work: 'Area for vegetable gardening',
  },
  {
    author: 'Usman8',
    license: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Un-homme-cultive-la-terre-realisateur-succes-com-wiki-loves-africa-cote-divoire-fan-club.jpg',
    work: 'Un homme cultive la terre',
  },
]
