import type { CardProduct, DeliveryZone, Plan } from '@/types/pricing';

/** Catalogue public : offres d'abonnement et cartes physiques (sans authentification). */
export type PricingService = {
  plans(): Promise<Plan[]>;
  cardProducts(): Promise<CardProduct[]>;
  deliveryZones(): Promise<DeliveryZone[]>;
};
