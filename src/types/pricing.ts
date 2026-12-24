/** Offre d'abonnement publiée (GET /public/plans). Prix en unités de la devise (XOF : francs CFA). */
export type Plan = {
  code: string;
  scope: 'PERSONAL' | 'ORGANIZATION';
  name: string;
  description?: string | undefined;
  free: boolean;
  /** Prix et limites de profils et de cartes par collaborateur. */
  perSeat: boolean;
  /** Sur devis : pas de prix public ni de commande en ligne. */
  quoteOnly: boolean;
  maxProfiles: number;
  maxCards: number;
  /** Collaborateurs d'une organisation (offre non facturée par siège). */
  maxSeats?: number | undefined;
  premiumTemplates: boolean;
  /** Jours de statistiques consultables ; absent : sans limite propre à l'offre. */
  analyticsHistoryDays?: number | undefined;
  trialDays?: number | undefined;
  /** Absent : offre proposée à l'année seulement. */
  monthlyPrice?: number | undefined;
  yearlyPrice?: number | undefined;
  /** Support de carte physique offert à la souscription (ex. PVC_NFC) ; absent : aucun. */
  includedCardProductCode?: string | undefined;
  currency: string;
};

/** Support physique proposé à la commande (GET /public/card-products). */
export type CardProduct = {
  code: string;
  material: 'PVC' | 'PREMIUM' | 'METAL';
  technology: 'QR_ONLY' | 'NFC';
  name: string;
  description?: string | undefined;
  /** Prix unitaire TTC. */
  unitPrice: number;
  currency: string;
  inStock: boolean;
};

/** Zone de livraison des cartes physiques (GET /public/delivery-zones) ; le retrait est gratuit. */
export type DeliveryZone = { code: string; name: string; fee: number; currency: string };
