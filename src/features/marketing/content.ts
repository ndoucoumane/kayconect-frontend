import {
  BarChart3,
  Building2,
  CalendarDays,
  Briefcase,
  Handshake,
  Layers,
  Palette,
  RefreshCw,
  Share2,
  ShieldCheck,
  Smartphone,
  UserRound,
  Users,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import { homeAnchor, homeSections, routes } from '@/constants/routes';

/**
 * Contenu éditorial du site vitrine.
 * Règles : aucune statistique commerciale inventée, aucun témoignage, aucune promesse
 * d'une fonctionnalité non disponible.
 */

/** Profil fictif affiché dans les illustrations du site vitrine (présenté comme un exemple). */
export const sampleProfile = {
  initials: 'AD',
  name: 'Awa Diop',
  role: 'Directrice commerciale',
  company: 'Sahel Conseil',
  email: 'awa.diop@sahelconseil.sn',
  website: 'sahelconseil.sn',
  city: 'Dakar, Sénégal',
  slug: 'awa-diop',
} as const;

/** Atouts présentés sous le hero (faits produit, pas des indicateurs de croissance). */
export const highlights = [
  { value: '1', unit: 'lien', label: 'Une identité professionnelle à une adresse unique' },
  { value: '0', unit: 'app', label: 'Aucune application à installer pour vos contacts' },
  { value: '1', unit: 'scan', label: 'Un QR Code pour partager vos coordonnées' },
  { value: '1', unit: 'clic', label: 'Pour enregistrer votre contact dans un téléphone' },
] as const;

export const whyReasons: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: Smartphone,
    title: 'Toujours accessible',
    description:
      'Votre carte reste disponible sur votre smartphone. Plus besoin de transporter des cartes papier ou de chercher un ancien contact.',
  },
  {
    icon: RefreshCw,
    title: 'Toujours à jour',
    description:
      'Modifiez vos coordonnées, votre fonction ou vos informations professionnelles sans devoir réimprimer vos cartes.',
  },
  {
    icon: Share2,
    title: 'Un seul partage, plusieurs possibilités',
    description:
      'Partagez votre identité professionnelle avec un QR Code, un lien ou directement depuis votre smartphone.',
  },
];

export const steps = [
  {
    label: 'Votre identité',
    title: 'Créez votre profil',
    description:
      'Ajoutez votre photo, votre nom, votre fonction, votre entreprise et vos coordonnées.',
  },
  {
    label: 'Votre style',
    title: 'Personnalisez votre carte',
    description:
      'Choisissez un modèle, vos couleurs et les informations que vous souhaitez présenter.',
  },
  {
    label: 'Votre lien',
    title: 'Partagez votre carte',
    description:
      'Utilisez votre lien personnel ou votre QR Code pour présenter votre identité professionnelle.',
  },
  {
    label: 'Votre réseau',
    title: 'Développez votre réseau',
    description:
      'Vos contacts consultent votre profil et enregistrent vos coordonnées directement dans leur téléphone.',
  },
] as const;

export type FeatureVisualKind = 'profile' | 'qr' | 'vcard' | 'share' | 'stats' | 'team';

export type FeaturePhotoKind = 'studio' | 'wood-front' | 'wood-back' | 'collection';

export const features: {
  visual: FeatureVisualKind;
  title: string;
  description: string;
  meta: string[];
  /** Photo facultative de cartes physiques : à défaut, l'illustration `visual` est affichée. */
  photo?: FeaturePhotoKind;
}[] = [
  {
    visual: 'profile',
    title: 'Profil professionnel',
    description:
      'Une page personnelle qui présente qui vous êtes, ce que vous faites et comment vous joindre.',
    meta: ['Photo', 'Poste et entreprise', 'Coordonnées', 'Réseaux sociaux', 'Portfolio'],
    photo: 'studio',
  },
  {
    visual: 'qr',
    title: 'QR Code intelligent',
    description:
      'Un QR Code associé à une adresse permanente. Il ouvre votre carte sans installer KayConnect.',
    meta: ['URL permanente', 'Sans application'],
    photo: 'wood-back',
  },
  {
    visual: 'vcard',
    title: 'Enregistrement du contact',
    description:
      'Un bouton télécharge votre fiche au format vCard, prête à rejoindre le répertoire du téléphone.',
    meta: ['vCard', 'iPhone', 'Android'],
  },
  {
    visual: 'share',
    title: 'Partage instantané',
    description: 'Envoyez votre carte par le canal que votre interlocuteur utilise déjà.',
    meta: ['WhatsApp', 'Email', 'SMS', 'LinkedIn', 'Lien direct'],
    photo: 'wood-front',
  },
  {
    visual: 'stats',
    title: 'Statistiques',
    description:
      'Suivez les visites, les scans et les interactions, selon les fonctionnalités activées.',
    meta: ['Visites', 'Scans', 'Interactions'],
  },
  {
    visual: 'team',
    title: 'Gestion professionnelle',
    description:
      'Créez plusieurs cartes et gérez les profils de vos collaborateurs depuis un espace entreprise.',
    meta: ['Plusieurs cartes', 'Espace entreprise'],
    photo: 'collection',
  },
];

export type Audience = {
  icon: LucideIcon;
  title: string;
  description: string;
  tags: string[];
  link: { label: string; to: string };
  /** Photo facultative : à défaut, une mise en scène studio dessinée est affichée. */
  image?: { src: string; alt: string };
};

const individualLink = { label: 'Créer ma carte', to: routes.register };
const teamLink = { label: 'Découvrir l’offre équipe', to: homeAnchor(homeSections.business) };

export const audiences: Audience[] = [
  {
    icon: Briefcase,
    title: 'Entrepreneurs et dirigeants',
    description:
      'Présentez votre entreprise et votre vision dès la première poignée de main, et restez joignable après la rencontre.',
    tags: ['Rendez-vous', 'Partenaires', 'Investisseurs'],
    link: individualLink,
  },
  {
    icon: UserRound,
    title: 'Consultants et freelances',
    description:
      'Votre expertise, vos réalisations et vos coordonnées réunies sur une page que vous mettez à jour vous-même.',
    tags: ['Portfolio', 'Services', 'Prise de contact'],
    link: individualLink,
  },
  {
    icon: Handshake,
    title: 'Commerciaux et représentants',
    description:
      'Partagez vos coordonnées en quelques secondes en visite client et laissez une fiche qui s’enregistre d’un geste.',
    tags: ['Prospection', 'Visites', 'Suivi client'],
    link: individualLink,
  },
  {
    icon: Building2,
    title: 'Entreprises et équipes',
    description:
      'Des cartes cohérentes pour tous vos collaborateurs, aux couleurs de votre marque, gérées depuis un seul espace.',
    tags: ['Collaborateurs', 'Image de marque', 'Administration'],
    link: teamLink,
  },
  {
    icon: CalendarDays,
    title: 'Événements et conférences',
    description:
      'Salons, forums, conférences : échangez vos coordonnées sans stock de cartes et retrouvez chaque rencontre.',
    tags: ['Salons', 'Conférences', 'Networking'],
    link: individualLink,
  },
  {
    icon: UsersRound,
    title: 'Associations et organisations',
    description:
      'Donnez à vos membres et responsables une identité commune et des coordonnées toujours exactes.',
    tags: ['Membres', 'Bureaux', 'Réseaux professionnels'],
    link: teamLink,
  },
];

export const businessFeatures: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: Users,
    title: 'Gestion des collaborateurs',
    description: 'Invitez vos équipes et suivez qui dispose d’une carte active.',
  },
  {
    icon: Layers,
    title: 'Création de cartes en équipe',
    description: 'Préparez les cartes de vos collaborateurs à partir d’un même modèle.',
  },
  {
    icon: Palette,
    title: 'Aux couleurs de l’entreprise',
    description: 'Logo, couleurs et mise en page harmonisés pour toute l’organisation.',
  },
  {
    icon: Building2,
    title: 'Gestion centralisée',
    description: 'Un seul espace pour mettre à jour les informations communes.',
  },
  {
    icon: BarChart3,
    title: 'Suivi des interactions',
    description: 'Une vue d’ensemble des visites et des scans de vos cartes.',
  },
  {
    icon: ShieldCheck,
    title: 'Administration des accès',
    description: 'Des rôles pour décider qui peut créer, modifier ou suspendre une carte.',
  },
];

export const comparison = {
  paper: [
    'Informations figées',
    'Réimpression à chaque changement',
    'Quantité limitée',
    'Aucune statistique',
  ],
  digital: [
    'Informations modifiables à tout moment',
    'QR Code permanent',
    'Partage illimité selon les conditions du service',
    'Possibilité de suivre les interactions',
  ],
} as const;

export const faq = [
  {
    id: 'definition',
    title: 'Qu’est-ce qu’une carte de visite numérique KayConnect ?',
    content:
      'C’est une page professionnelle à votre nom, accessible par un lien et un QR Code. Elle réunit votre photo, votre fonction, votre entreprise, vos coordonnées et vos réseaux, et permet à vos interlocuteurs d’enregistrer votre contact dans leur téléphone.',
  },
  {
    id: 'creation',
    title: 'Comment créer ma carte ?',
    content:
      'Créez votre compte, renseignez votre profil puis choisissez un modèle et vos couleurs. Dès que vous publiez votre carte, vous obtenez votre lien personnel et votre QR Code.',
  },
  {
    id: 'application',
    title: 'Est-ce que mes contacts doivent installer une application ?',
    content:
      'Non. Votre carte s’ouvre dans le navigateur de leur smartphone ou de leur ordinateur, à partir de votre lien ou de votre QR Code. Aucun compte ni aucune installation ne leur est demandé.',
  },
  {
    id: 'partage',
    title: 'Comment partager ma carte ?',
    content:
      'Faites scanner votre QR Code, ou envoyez votre lien par WhatsApp, email, SMS ou LinkedIn. Vous pouvez aussi télécharger votre QR Code pour l’ajouter à une signature d’email, une présentation ou un support imprimé.',
  },
  {
    id: 'modification',
    title: 'Puis-je modifier mes informations après la création ?',
    content:
      'Oui, à tout moment depuis votre espace. Votre lien et votre QR Code restent les mêmes : les personnes qui consultent votre carte voient toujours la dernière version, sans rien réimprimer.',
  },
  {
    id: 'vcard',
    title: 'Est-ce que je peux enregistrer ma carte dans mon téléphone ?',
    content:
      'Le bouton « Ajouter aux contacts » télécharge une fiche au format vCard, reconnue par les smartphones récents (iPhone et Android). Vos interlocuteurs l’ouvrent pour vous ajouter à leur répertoire.',
  },
  {
    id: 'plusieurs',
    title: 'Puis-je avoir plusieurs cartes ?',
    content:
      'Oui, par exemple pour deux activités distinctes ou deux fonctions. Le nombre de cartes disponibles dépend de votre formule.',
  },
  {
    id: 'entreprises',
    title: 'KayConnect est-il adapté aux entreprises ?',
    content:
      'Oui. L’espace entreprise permet de gérer les cartes des collaborateurs, d’harmoniser l’image de marque et de définir qui peut créer ou modifier les cartes de l’organisation.',
  },
  {
    id: 'nfc',
    title: 'Est-il possible d’utiliser une carte physique NFC ?',
    content:
      'KayConnect est conçu pour associer une carte physique NFC à votre carte numérique : il suffit de l’approcher d’un smartphone compatible pour ouvrir votre profil. Les modalités de commande et de livraison sont précisées lors de la souscription ; contactez notre équipe pour connaître leur disponibilité dans votre pays.',
  },
  {
    id: 'confidentialite',
    title: 'Comment protéger mes informations personnelles ?',
    content:
      'Vous choisissez les informations affichées sur votre carte publique et pouvez masquer celles que vous ne souhaitez pas partager. Vous pouvez aussi suspendre votre carte à tout moment pour la rendre inaccessible. Le détail du traitement de vos données figure dans notre politique de confidentialité.',
  },
];
