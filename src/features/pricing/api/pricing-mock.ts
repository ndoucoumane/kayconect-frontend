import { demoDelay } from '@/mocks/demo-store';
import type { CardProduct, DeliveryZone, Plan } from '@/types/pricing';
import type { PricingService } from './pricing-service';

/**
 * DÉMONSTRATION : copie du catalogue installé par le backend (migrations V11, V12 et V19, cartes
 * physiques) ; tous les supports sont mis en stock pour permettre une commande de
 * démonstration. En production, prix et stocks viennent du backend et se modifient dans
 * l'administration, sans redéploiement du frontend.
 */
export const demoPlans: Plan[] = [
  {
    code: 'FREE',
    scope: 'PERSONAL',
    name: 'Gratuit',
    description: 'Une carte numérique et son QR Code, pour démarrer.',
    free: true,
    perSeat: false,
    quoteOnly: false,
    maxProfiles: 1,
    maxCards: 1,
    premiumTemplates: false,
    analyticsHistoryDays: 30,
    currency: 'XOF',
  },
  {
    code: 'BASIC',
    scope: 'PERSONAL',
    name: 'Basic',
    description: 'Votre carte NFC et votre carte de visite numérique, pour toute l’année.',
    free: false,
    perSeat: false,
    quoteOnly: false,
    maxProfiles: 1,
    maxCards: 1,
    premiumTemplates: false,
    analyticsHistoryDays: 30,
    yearlyPrice: 9900,
    includedCardProductCode: 'PVC_NFC',
    currency: 'XOF',
  },
  {
    code: 'PRO',
    scope: 'PERSONAL',
    name: 'Pro',
    description: 'Plusieurs cartes pour vos activités, les modèles premium et tout l’historique.',
    free: false,
    perSeat: false,
    quoteOnly: false,
    maxProfiles: 3,
    maxCards: 5,
    premiumTemplates: true,
    trialDays: 14,
    yearlyPrice: 14900,
    includedCardProductCode: 'PVC_NFC',
    currency: 'XOF',
  },
  {
    code: 'ELITE',
    scope: 'PERSONAL',
    name: 'Elite',
    description: 'Une carte NFC premium et une carte numérique soignée par notre équipe.',
    free: false,
    perSeat: false,
    quoteOnly: false,
    maxProfiles: 3,
    maxCards: 5,
    premiumTemplates: true,
    yearlyPrice: 34900,
    includedCardProductCode: 'PREMIUM_NFC',
    currency: 'XOF',
  },
  {
    code: 'ORGANIZATION_FREE',
    scope: 'ORGANIZATION',
    name: 'Entreprise découverte',
    description: 'Une petite équipe pour essayer les cartes d’entreprise.',
    free: true,
    perSeat: false,
    quoteOnly: false,
    maxProfiles: 2,
    maxCards: 3,
    maxSeats: 3,
    premiumTemplates: false,
    analyticsHistoryDays: 30,
    currency: 'XOF',
  },
  {
    code: 'BUSINESS',
    scope: 'ORGANIZATION',
    name: 'Business',
    description:
      'Tarif par collaborateur : profils et cartes d’entreprise, modèles premium, statistiques complètes.',
    free: false,
    perSeat: true,
    quoteOnly: false,
    maxProfiles: 1,
    maxCards: 2,
    premiumTemplates: true,
    trialDays: 14,
    monthlyPrice: 2500,
    yearlyPrice: 25000,
    currency: 'XOF',
  },
  {
    code: 'ENTERPRISE',
    scope: 'ORGANIZATION',
    name: 'Enterprise',
    description:
      'Sur devis : volumes, limites et accompagnement adaptés aux grandes organisations.',
    free: false,
    perSeat: false,
    quoteOnly: true,
    maxProfiles: 50,
    maxCards: 100,
    maxSeats: 50,
    premiumTemplates: true,
    currency: 'XOF',
  },
];

const cardProducts: CardProduct[] = [
  {
    code: 'PVC_QR',
    material: 'PVC',
    technology: 'QR_ONLY',
    name: 'Carte PVC QR',
    description: 'Carte PVC imprimée avec le QR Code de votre carte numérique.',
    unitPrice: 5000,
    currency: 'XOF',
    inStock: true,
  },
  {
    code: 'PVC_NFC',
    material: 'PVC',
    technology: 'NFC',
    name: 'Carte PVC NFC',
    description: 'Carte PVC avec puce NFC et QR Code imprimé.',
    unitPrice: 10000,
    currency: 'XOF',
    inStock: true,
  },
  {
    code: 'PREMIUM_QR',
    material: 'PREMIUM',
    technology: 'QR_ONLY',
    name: 'Carte Premium QR',
    description: 'Carte à finition premium imprimée avec le QR Code de votre carte numérique.',
    unitPrice: 12000,
    currency: 'XOF',
    inStock: true,
  },
  {
    code: 'PREMIUM_NFC',
    material: 'PREMIUM',
    technology: 'NFC',
    name: 'Carte Premium NFC',
    description: 'Carte à finition premium avec puce NFC et QR Code imprimé.',
    unitPrice: 18000,
    currency: 'XOF',
    inStock: true,
  },
  {
    code: 'METAL_NFC',
    material: 'METAL',
    technology: 'NFC',
    name: 'Carte Métal NFC',
    description: 'Carte métallique gravée avec puce NFC et QR Code.',
    unitPrice: 35000,
    currency: 'XOF',
    inStock: true,
  },
];

const deliveryZones: DeliveryZone[] = [
  { code: 'DAKAR', name: 'Dakar', fee: 1000, currency: 'XOF' },
  { code: 'SENEGAL', name: 'Sénégal (hors Dakar)', fee: 3000, currency: 'XOF' },
];

export const pricingMock: PricingService = {
  async plans() {
    await demoDelay(200);
    return structuredClone(demoPlans);
  },
  async cardProducts() {
    await demoDelay(200);
    return structuredClone(cardProducts);
  },
  async deliveryZones() {
    await demoDelay(200);
    return structuredClone(deliveryZones);
  },
};
