/**
 * Présentation des offres personnelles de la page Tarifs : chacune comprend une carte de visite NFC
 * livrée en 24 h à Dakar. Contenu éditorial seulement : prix, limites et carte incluse viennent du
 * catalogue du backend (GET /public/plans, codes BASIC, PRO et ELITE).
 */
export type OfferCode = 'BASIC' | 'PRO' | 'ELITE';

export type Offer = {
  code: OfferCode;
  audience: string;
  pitch: string;
  /** « Tout Basic, et en plus : » */
  intro?: string | undefined;
  /** Remplace l'unité du prix (« paiement unique » au lieu de « / an »). */
  unit?: string | undefined;
  /** Remplace la note sous le prix (durée couverte). */
  note?: string | undefined;
  features: readonly string[];
};

export const DELIVERY_PROMISE = 'Livraison 24h à Dakar';

/** Présentation d'une offre du catalogue, si elle fait partie des offres mises en avant. */
export const offerFor = (code: string) => offers.find((offer) => offer.code === code);

export const offers: readonly Offer[] = [
  {
    code: 'BASIC',
    audience: 'Pour démarrer',
    pitch: 'Votre carte NFC et votre carte de visite numérique, pour toute l’année.',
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
    audience: 'Pour les professionnels',
    pitch: 'Plusieurs cartes pour vos activités, les modèles premium et tout l’historique.',
    intro: 'Tout Basic, et en plus :',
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
    audience: 'Pour se démarquer',
    pitch: 'Une carte NFC premium et une carte numérique soignée par notre équipe.',
    intro: 'Tout Pro, et en plus :',
    unit: 'paiement unique',
    note: 'Valable 1 an, sans renouvellement automatique',
    features: [
      'Carte de visite NFC premium incluse',
      'Mise en page de votre carte réalisée par notre équipe',
      'Accompagnement prioritaire',
    ],
  },
];
