import type { Locale } from './translations'

/**
 * Textes de la landing refaite, de l'annuaire, des tarifs, des inscriptions et
 * de la fenêtre de connexion. Fusionnés avec `TRANSLATIONS` dans `i18n.tsx`.
 *
 * Anglais : complet. Wolof : libellés courts seulement, À FAIRE RELIRE.
 * Fon et diola : rien de nouveau ici ; il faut un traducteur natif pour les
 * textes longs, qui restent en français en attendant (repli automatique).
 */
export const SITE_TRANSLATIONS: Record<Exclude<Locale, 'fr'>, Record<string, string>> = {
  en: {
    // En-tête, pied de page, sélecteur
    Tarifs: 'Pricing',
    'AgriBoussole — accueil': 'AgriBoussole — home',
    'AgriBoussole nécessite JavaScript pour fonctionner.': 'AgriBoussole needs JavaScript to work.',
    '. Tous droits réservés.': '. All rights reserved.',
    'Crédits photos': 'Photo credits',
    'Photos issues de Wikimedia Commons, utilisées sous licence Creative Commons et redimensionnées pour le site.':
      'Photos from Wikimedia Commons, used under Creative Commons licences and resized for the site.',
    'Voir la source': 'View source',
    'Photos : Wikimedia Commons, images redimensionnées —': 'Photos: Wikimedia Commons, resized images —',

    // Hero et recherche
    'Le bon accompagnement pour faire pousser votre projet agricole.': 'The right support to grow your farming project.',
    'AgriBoussole situe la maturité de votre projet agri-agro et vous oriente vers les structures d’accompagnement (SAEI) adaptées à votre phase, à votre ville et à votre filière.':
      'AgriBoussole assesses how mature your agri-food project is and points you to the support organisations (SAEI) that fit your stage, your city and your value chain.',
    'Service, besoin ou nom de structure': 'Service, need or organisation name',
    'Un besoin, un service…': 'A need, a service…',
    'Rechercher une structure d’accompagnement': 'Search for a support organisation',
    'Tous les pays': 'All countries',
    Bénin: 'Benin',
    Sénégal: 'Senegal',
    "Côte d'Ivoire": 'Côte d’Ivoire',
    'Populaire :': 'Popular:',
    Financement: 'Funding',
    Incubation: 'Incubation',
    Mentorat: 'Mentoring',
    Coopératives: 'Cooperatives',
    Femmes: 'Women',
    Jeunes: 'Youth',
    'Créer mon profil gratuit': 'Create my free profile',
    'Explorer l’annuaire': 'Explore the directory',
    'structures référencées dans 3 pays': 'organisations listed in 3 countries',
    'Une productrice ivoirienne tient une grande bassine de farine de maïs devant son atelier.':
      'An Ivorian producer holds a large basin of maize flour in front of her workshop.',
    'Des planches de maraîchage irriguées au Bénin, avec un jardinier au loin.':
      'Irrigated vegetable beds in Benin, with a gardener in the distance.',

    // Besoins
    'Par où commencer ?': 'Where to start?',
    'Partez de votre besoin, nous trouvons la bonne porte.': 'Start from your need, we find the right door.',
    'Chaque entrée ouvre l’annuaire déjà filtré sur les structures qui répondent à votre situation.':
      'Each entry opens the directory already filtered on the organisations that match your situation.',
    'Je lance mon projet': 'I am starting my project',
    'Passer de l’idée à un projet structuré, avec des structures qui accompagnent l’idéation.':
      'Go from an idea to a structured project, with organisations that support ideation.',
    'Structures pour démarrer': 'Organisations to get started',
    'Je veux être incubé': 'I want to be incubated',
    'Rejoindre un incubateur pour tester son offre, se former et trouver ses premiers clients.':
      'Join an incubator to test your offer, get trained and find your first customers.',
    'Voir les incubateurs': 'See incubators',
    'Je cherche un financement': 'I am looking for funding',
    'Identifier les structures qui financent ou préparent aux financements agricoles.':
      'Find the organisations that fund farming projects or prepare you for funding.',
    'Voir les financeurs': 'See funders',
    'Je développe mon activité': 'I am growing my business',
    'Changer d’échelle : accélération, appui technique, accès aux marchés.':
      'Scale up: acceleration, technical support, market access.',
    'Accompagnement croissance': 'Growth support',

    // Comment ça marche
    'Ce qui change': 'What changes',
    'On part de la maturité de votre projet, pas d’une simple liste de contacts.':
      'We start from how mature your project is, not from a plain list of contacts.',
    'Une boussole, pas un simple annuaire.': 'A compass, not just a directory.',
    'Quatre étapes pour passer de « je ne sais pas à qui m’adresser » à un accompagnement concret.':
      'Four steps to go from “I don’t know who to ask” to real support.',
    'Créez votre profil': 'Create your profile',
    'Pays, ville, filière et type de profil : quelques minutes suffisent.':
      'Country, city, value chain and profile type: a few minutes are enough.',
    'Identifiez votre phase': 'Find your stage',
    'Un quiz de 7 questions situe votre projet parmi 7 phases de maturité.':
      'A 7-question quiz places your project among 7 maturity stages.',
    'Recevez vos recommandations': 'Get your recommendations',
    'Les structures de votre pays, classées selon votre ville et votre phase.':
      'Organisations in your country, ranked by your city and your stage.',
    'Avancez avec les SAEI': 'Move forward with SAEIs',
    'Postulez aux offres, suivez des formations et échangez par messagerie.':
      'Apply to offers, take training courses and chat through messaging.',

    // Annuaire et globe
    'L’annuaire': 'The directory',
    'Trois pays, des structures vérifiées près de chez vous.': 'Three countries, verified organisations near you.',
    'Incubateurs, accélérateurs, financeurs et appui technique : chaque fiche précise la zone d’intervention et les stades accompagnés.':
      'Incubators, accelerators, funders and technical support: each listing gives the area covered and the stages supported.',
    'Pays couverts': 'Countries covered',
    "Bénin, Sénégal, Côte d'Ivoire": 'Benin, Senegal, Côte d’Ivoire',
    'Structures référencées': 'Organisations listed',
    'Fiches vérifiées dans l’annuaire': 'Verified listings in the directory',
    'Phases de maturité': 'Maturity stages',
    'Votre phase en 7 questions': 'Your stage in 7 questions',
    Gratuit: 'Free',
    'Pour les entrepreneurs': 'For entrepreneurs',
    'Faites glisser le globe, ou cliquez sur un pays': 'Drag the globe, or click a country',
    "Globe terrestre : Bénin, Sénégal, Côte d'Ivoire sont mis en évidence. Cliquez sur un pays pour afficher ses structures.":
      'Globe: Benin, Senegal and Côte d’Ivoire are highlighted. Click a country to show its organisations.',
    'Choisir un pays': 'Choose a country',
    'Stades accompagnés :': 'Stages supported:',

    // Typologies, stades, publics (libellés d'interface)
    'Entreprise privée': 'Private company',
    'ONG / OSC': 'NGO / CSO',
    'Agence publique': 'Public agency',
    'Recherche / Université': 'Research / University',
    Incubateur: 'Incubator',
    Accélérateur: 'Accelerator',
    'Recherche & innovation': 'Research & innovation',
    'Appui technique': 'Technical support',
    'Plateforme réseau': 'Network platform',
    Idéation: 'Ideation',
    Création: 'Creation',
    Croissance: 'Growth',
    Développement: 'Development',
    Accélération: 'Acceleration',
    "Passage à l'échelle": 'Scaling up',
    Entrepreneurs: 'Entrepreneurs',
    Startups: 'Start-ups',
    Startup: 'Start-up',
    PME: 'SMEs',
    'Organisations paysannes': 'Farmers’ organisations',
    'Organisation paysanne': 'Farmers’ organisation',
    Étudiants: 'Students',
    Étudiant: 'Student',
    Individuel: 'Individual',
    Coopérative: 'Cooperative',

    // Deux profils
    'Deux profils': 'Two profiles',
    'Une plateforme, deux façons d’avancer.': 'One platform, two ways forward.',
    'Trouvez l’accompagnement qui correspond à votre phase.': 'Find the support that matches your stage.',
    'Votre phase de maturité': 'Your maturity stage',
    'Un diagnostic rapide pour savoir quel accompagnement chercher maintenant.':
      'A quick check to know which support to look for now.',
    'Des structures adaptées': 'Organisations that fit',
    'Incubateurs, financeurs et appui technique proches de chez vous.':
      'Incubators, funders and technical support near you.',
    'Dans votre langue': 'In your language',
    'Français, anglais, fon, wolof et diola, avec l’assistant Boussole IA.':
      'French, English, Fon, Wolof and Diola, with the Boussole AI assistant.',
    'Rendez votre accompagnement visible et pilotez-le.': 'Make your support visible and manage it.',
    'Une fiche dans l’annuaire': 'A listing in the directory',
    'Visible dans l’annuaire public dès la validation de votre accréditation.':
      'Visible in the public directory as soon as your accreditation is approved.',
    'Offres et candidatures': 'Offers and applications',
    'Publiez vos appels et traitez les candidatures au même endroit.':
      'Publish your calls and handle applications in one place.',
    'Formations en ligne': 'Online training',
    'Créez des modules et suivez la progression de chaque inscrit.':
      'Create modules and follow each learner’s progress.',
    'Des visuels prêts pour WhatsApp et les réseaux sociaux, à vos couleurs.':
      'Visuals ready for WhatsApp and social media, in your colours.',

    // FAQ
    'Questions fréquentes': 'Frequently asked questions',
    'Tout savoir avant de vous lancer.': 'Everything to know before you start.',
    'Une autre question ? Contactez directement une structure depuis sa fiche, ou posez-la à l’assistant Boussole IA une fois connecté.':
      'Another question? Contact an organisation directly from its listing, or ask the Boussole AI assistant once signed in.',
    'Qu’est-ce qu’une SAEI ?': 'What is a SAEI?',
    'Une Structure d’Accompagnement à l’Entrepreneuriat et à l’Innovation : incubateur, accélérateur, structure d’appui technique, de financement, de recherche ou réseau d’entrepreneurs. AgriBoussole les réunit dans un annuaire unique pour le Bénin, le Sénégal et la Côte d’Ivoire.':
      'A Support Organisation for Entrepreneurship and Innovation: an incubator, accelerator, technical support, funding or research organisation, or an entrepreneurs’ network. AgriBoussole brings them together in a single directory for Benin, Senegal and Côte d’Ivoire.',
    'L’inscription est-elle gratuite pour les entrepreneurs ?': 'Is signing up free for entrepreneurs?',
    'Oui. Créer votre profil, identifier votre phase, consulter l’annuaire et contacter une structure ne vous coûte rien.':
      'Yes. Creating your profile, finding your stage, browsing the directory and contacting an organisation cost you nothing.',
    'Comment AgriBoussole choisit-il les structures recommandées ?': 'How does AgriBoussole choose the recommended organisations?',
    'Après votre inscription, un quiz de 7 questions évalue la maturité de votre projet et vous situe parmi 7 phases. Les structures de votre pays vous sont alors proposées en tenant compte de votre ville et de votre phase. Vous pouvez refaire le quiz à tout moment.':
      'After you sign up, a 7-question quiz assesses how mature your project is and places you among 7 stages. Organisations in your country are then suggested based on your city and your stage. You can retake the quiz at any time.',
    'Comment une structure d’accompagnement peut-elle rejoindre la plateforme ?':
      'How can a support organisation join the platform?',
    'Remplissez le formulaire « Devenir une SAEI » en joignant, si possible, un justificatif. L’équipe d’administration vérifie la demande ; une fois validée, vous accédez à votre espace pour publier offres, formations et contenus.':
      'Fill in the “Become a SAEI” form, attaching supporting evidence if possible. The admin team checks the request; once approved, you get your own space to publish offers, training and content.',
    'Puis-je utiliser AgriBoussole sur mon téléphone ?': 'Can I use AgriBoussole on my phone?',
    'Oui. AgriBoussole s’installe comme une application depuis le menu de votre navigateur, sans passer par un magasin d’applications. Les pages déjà consultées, comme l’annuaire, restent accessibles quand la connexion est faible.':
      'Yes. AgriBoussole installs like an app from your browser menu, without an app store. Pages you have already opened, such as the directory, stay available when the connection is weak.',

    // Appel final
    'Votre prochaine étape': 'Your next step',
    'Chaque projet agricole mérite le bon accompagnement.': 'Every farming project deserves the right support.',
    'Créez votre profil en quelques minutes, identifiez votre phase et découvrez les structures prêtes à vous accompagner.':
      'Create your profile in a few minutes, find your stage and discover the organisations ready to support you.',

    // Page annuaire et fiche
    Annuaire: 'Directory',
    'Structures d’accompagnement': 'Support organisations',
    'Recherchez parmi les structures SAEI publiées au Bénin, au Sénégal et en Côte d’Ivoire par mot-clé, pays, ville, typologie, public cible ou stade.':
      'Search the SAEI organisations published in Benin, Senegal and Côte d’Ivoire by keyword, country, city, type, target audience or stage.',
    'Nom, ville, service, besoin…': 'Name, city, service, need…',
    'Toutes les villes': 'All cities',
    Typologie: 'Type',
    'Toutes les typologies': 'All types',
    'Public cible': 'Target audience',
    'Tous les publics': 'All audiences',
    Stade: 'Stage',
    'Tous les stades': 'All stages',
    Page: 'Page',
    Précédent: 'Previous',
    Suivant: 'Next',
    'Contacter via la plateforme': 'Contact through the platform',
    Présentation: 'Overview',
    'Statut juridique': 'Legal status',
    'Structure publique': 'Public body',
    Spécialisation: 'Specialisation',
    'Zone d’intervention': 'Area covered',
    Nationale: 'National',
    Source: 'Source',
    'Revue documentaire': 'Desk review',
    'Contact de la structure': 'Organisation contact',
    'Les coordonnées personnelles des contacts ne sont pas publiées sur AgriBoussole.':
      'Contacts’ personal details are not published on AgriBoussole.',

    // Tarifs
    'Une formule pour chaque étape de votre projet.': 'A plan for every stage of your project.',
    'L’essentiel reste gratuit. Les abonnements, en FCFA par mois, ajoutent des services à ceux qui veulent aller plus loin.':
      'The essentials stay free. Subscriptions, in FCFA per month, add services for those who want to go further.',
    'Choisir un profil': 'Choose a profile',
    'Structures (SAEI)': 'Organisations (SAEI)',
    Recommandée: 'Recommended',
    'FCFA / mois': 'FCFA / month',
    Bientôt: 'Soon',
    Souscrire: 'Subscribe',
    'Inclus :': 'Included:',
    'Non inclus :': 'Not included:',
    'Votre formule actuelle': 'Your current plan',
    'Paiement bientôt disponible': 'Payment available soon',
    'Phase de lancement : le paiement en ligne n’est pas encore activé. Les fonctionnalités déjà disponibles restent accessibles gratuitement ; celles marquées « Bientôt » arrivent prochainement.':
      'Launch phase: online payment is not active yet. Features already available stay free; those marked “Soon” are on their way.',
    'Pour situer votre projet et trouver la bonne structure.': 'To assess your project and find the right organisation.',
    'Pour ne manquer aucune offre et échanger avec d’autres porteurs de projet.':
      'To never miss an offer and connect with other project owners.',
    'Quiz de maturité en 7 phases': '7-stage maturity quiz',
    'Annuaire ciblé et recommandations de structures': 'Targeted directory and organisation recommendations',
    'Messages aux SAEI et candidatures aux offres': 'Messages to SAEIs and applications to offers',
    'Interface en français, anglais, fon, wolof et diola': 'Interface in French, English, Fon, Wolof and Diola',
    'Assistant Boussole IA (volume standard)': 'Boussole AI assistant (standard volume)',
    'Offres des SAEI reçues par e-mail et SMS': 'SAEI offers sent to you by e-mail and SMS',
    'Volume accru d’échanges avec Boussole IA': 'More exchanges with Boussole AI',
    'Accès aux profils d’autres entrepreneurs pour créer des coopératives':
      'Access to other entrepreneurs’ profiles to build cooperatives',
    Visibilité: 'Visibility',
    Essentiel: 'Essential',
    'Pour être trouvée par les entrepreneurs et publier vos offres.': 'To be found by entrepreneurs and publish your offers.',
    'Fiche visible par tous les entrepreneurs de l’annuaire': 'Listing visible to every entrepreneur in the directory',
    'Publication d’offres et réception de candidatures': 'Publish offers and receive applications',
    'Messagerie avec les entrepreneurs': 'Messaging with entrepreneurs',
    'Suivi de l’équipe, des offres et des indicateurs': 'Track your team, offers and indicators',
    'Ciblage d’entrepreneurs précis pour l’envoi de messages': 'Target specific entrepreneurs when sending messages',
    'Espace de formation pour vos entrepreneurs': 'Training space for your entrepreneurs',
    'Interconnexion avec les autres SAEI': 'Connection with other SAEIs',
    'Studio de création de contenu visuel': 'Visual content studio',
    'Demander l’accréditation': 'Request accreditation',
    'Semi-premium': 'Semi-premium',
    Premium: 'Premium',
    'Pour cibler vos messages et former les entrepreneurs que vous suivez.':
      'To target your messages and train the entrepreneurs you support.',
    'Pour travailler en réseau et produire vos propres contenus.': 'To work as a network and create your own content.',

    // Inscriptions
    'Précisions (facultatif)': 'Details (optional)',
    'Utilisé pour mesurer la représentativité dans le réseau.': 'Used to measure representation across the network.',
    'Déjà inscrit ?': 'Already registered?',
    'Ex. maraîchage, transformation, élevage…': 'E.g. market gardening, processing, livestock…',
    'Votre demande sera examinée par un administrateur avant publication dans l’annuaire.':
      'An administrator will review your request before it is published in the directory.',
    'Vous accompagnez des entrepreneurs agricoles au Bénin, au Sénégal ou en Côte d’Ivoire ? Déposez votre demande : elle alimentera directement l’annuaire AgriBoussole après validation et vous donnera accès à votre espace SAEI.':
      'Do you support farming entrepreneurs in Benin, Senegal or Côte d’Ivoire? Submit your request: once approved, it goes straight into the AgriBoussole directory and gives you access to your SAEI space.',
    'Identité de la structure : nom, acronyme, pays, département, ville et statut juridique.':
      'Organisation identity: name, acronym, country, department, city and legal status.',
    'Typologie : incubateur, accélérateur, recherche & innovation, appui technique, financement ou plateforme réseau.':
      'Type: incubator, accelerator, research & innovation, technical support, funding or network platform.',
    'Services proposés, publics cibles et stade de développement accompagné.':
      'Services offered, target audiences and development stage supported.',
    'Coordonnées du contact et de la structure, justificatif et logo (facultatifs).':
      'Contact and organisation details, supporting document and logo (optional).',
    'Je suis entrepreneur': 'I am an entrepreneur',

    Fermer: 'Close',

    // Connexion
    'Accédez à votre espace AgriBoussole.': 'Access your AgriBoussole space.',
    'Afficher le mot de passe': 'Show password',
    'Masquer le mot de passe': 'Hide password',
    'Adresse email': 'Email address',
    'Connexion…': 'Signing in…',
    'Vous représentez une SAEI ?': 'Do you represent a SAEI?',
    'Demander une accréditation': 'Request accreditation',
    'Connexion réussie.': 'Signed in.',
    'Connexion impossible': 'Sign-in failed',
    'Compte en attente de validation': 'Account awaiting approval',
    'L’adresse email est obligatoire.': 'The email address is required.',
    'Adresse email invalide.': 'Invalid email address.',
    'Le mot de passe est obligatoire.': 'The password is required.',
  },

  // Libellés courts seulement — À FAIRE RELIRE par un locuteur natif.
  wo: {
    Fermer: 'Tëj',
    Tarifs: 'Njëg yi',
    Gratuit: 'Ci neen',
    Souscrire: 'Bindu',
    Bientôt: 'Léegi',
    'Tous les pays': 'Réew yépp',
    Sénégal: 'Senegaal',
    "Côte d'Ivoire": 'Kodivuar',
    Entrepreneurs: 'Borom xayma yi',
    'Créer mon profil gratuit': 'Defal sa profil ci neen',
    'Explorer l’annuaire': 'Séet ci téerebu kuréel yi',
  },

  fon: {},

  dyo: {},
}

/**
 * Textes contenant un nombre ou un nom variable (« Voir les 78 structures — Bénin »).
 * `$1`, `$2`… reprennent les groupes capturés ; un nom de pays capturé est lui-même traduit.
 * Les motifs s'appliquent au texte normalisé (apostrophe droite ').
 */
export const SITE_PATTERNS: Partial<Record<Exclude<Locale, 'fr'>, [RegExp, string][]>> = {
  en: [
    [/^Voir les (\d[\d\s ]*) structures — (.+)$/, 'See the $1 organisations — $2'],
    [/^Voir l'annuaire — (.+)$/, 'See the directory — $1'],
    [/^(\d[\d\s ]*) structures? trouvées?$/, '$1 organisations found'],
    [/^(.+), (Bénin|Sénégal|Côte d'Ivoire)$/, '$1, $2'],
    [/^Aucune structure publiée pour (.+) pour l'instant\.$/, 'No organisation published for $1 yet.'],
  ],
}
