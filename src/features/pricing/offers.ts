/**
 * Offres affichées sur la page Tarifs : chacune comprend une carte de visite NFC livrée en 24 h à
 * Dakar. Contenu éditorial, indépendant du catalogue d'abonnements du backend (GET /public/plans)
 * tant que celui-ci n'a pas été aligné sur ces offres.
 */
export type OfferCode = 'BASIC' | 'PRO' | 'ELITE';

export type Offer = {
  code: OfferCode;
  name: string;
  audience: string;
  pitch: string;
  /** « Tout Basic, et en plus : » */
  intro?: string | undefined;
  /** Montant en francs CFA (XOF). */
  price: number;
  /** « / an » ou « paiement unique ». */
  unit: string;
  /** Équivalent mensuel ou durée couverte. */
  note: string;
  features: readonly string[];
};

export const DELIVERY_PROMISE = 'Livraison 24h à Dakar';

export const offers: readonly Offer[] = [
  {
    code: 'BASIC',
    name: 'Basic',
    audience: 'Pour démarrer',
    pitch: 'Votre carte NFC et votre carte de visite numérique, pour toute l’année.',
    price: 9900,
    unit: '/ an',
    note: 'Soit 825 F CFA par mois',
    features: [
      'Carte de visite NFC incluse',
      '1 carte numérique',
      '1 profil professionnel',
      'Lien permanent et QR Code personnalisable',
      'Enregistrement dans les contacts du téléphone (vCard)',
      'Formulaire « Laisser mes coordonnées »',
      'Carnet de contacts, notes et rappels',
      'Statistiques des 30 derniers jours',
    ],
  },
  {
    code: 'PRO',
    name: 'Pro',
    audience: 'Pour les professionnels',
    pitch: 'Plusieurs cartes pour vos activités, les modèles premium et tout l’historique.',
    intro: 'Tout Basic, et en plus :',
    price: 14900,
    unit: '/ an',
    note: 'Soit 1 240 F CFA par mois',
    features: [
      'Carte de visite NFC incluse',
      'Jusqu’à 5 cartes numériques',
      '3 profils professionnels',
      'Modèles premium du Design Studio',
      'Statistiques sans limite d’historique',
      'Export CSV et vCard de vos contacts',
    ],
  },
  {
    code: 'ELITE',
    name: 'Elite',
    audience: 'Pour se démarquer',
    pitch: 'Une carte NFC premium et une carte numérique soignée par notre équipe.',
    intro: 'Tout Pro, et en plus :',
    price: 34900,
    unit: 'paiement unique',
    note: 'Valable 1 an, sans renouvellement automatique',
    features: [
      'Carte de visite NFC premium incluse',
      'Mise en page de votre carte réalisée par notre équipe',
      'Accompagnement prioritaire',
    ],
  },
];
