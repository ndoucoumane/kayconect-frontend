import type { Plan } from '@/types/pricing';
import { displayedPrice, effectivePeriod, planHighlights, yearlySavingMonths } from './plan-offer';

const base: Plan = {
  code: 'PRO',
  scope: 'PERSONAL',
  name: 'Pro',
  free: false,
  perSeat: false,
  quoteOnly: false,
  maxProfiles: 3,
  maxCards: 5,
  premiumTemplates: true,
  trialDays: 14,
  monthlyPrice: 3000,
  yearlyPrice: 30000,
  currency: 'XOF',
};

// Intl fr-FR sépare les milliers par une espace fine insécable.
const normalize = (value: string | undefined) => value?.replace(/\s/g, ' ');

describe('offres', () => {
  it('affiche le prix mensuel ou annuel en francs CFA', () => {
    expect(normalize(displayedPrice(base, 'MONTHLY').amount)).toBe('3 000 F CFA');
    expect(displayedPrice(base, 'MONTHLY').unit).toBe(' / mois');
    const yearly = displayedPrice(base, 'YEARLY');
    expect(normalize(yearly.amount)).toBe('30 000 F CFA');
    expect(yearly.unit).toBe(' / an');
    expect(normalize(yearly.note)).toBe('Soit 2 500 F CFA par mois');
  });

  it('distingue le prix par collaborateur, l’offre gratuite et le devis', () => {
    expect(displayedPrice({ ...base, perSeat: true }, 'MONTHLY').unit).toBe(
      ' / collaborateur / mois',
    );
    expect(normalize(displayedPrice({ ...base, free: true }, 'YEARLY').amount)).toBe('0 F CFA');
    expect(displayedPrice({ ...base, quoteOnly: true }, 'YEARLY').amount).toBe('Sur devis');
  });

  it('affiche le prix annuel d’une offre proposée à l’année seulement', () => {
    const yearlyOnly = { ...base, monthlyPrice: undefined, yearlyPrice: 14900 };
    expect(effectivePeriod(yearlyOnly, 'MONTHLY')).toBe('YEARLY');
    expect(effectivePeriod(base, 'MONTHLY')).toBe('MONTHLY');
    const price = displayedPrice(yearlyOnly, 'MONTHLY');
    expect(normalize(price.amount)).toBe('14 900 F CFA');
    expect(price.unit).toBe(' / an');
  });

  it('annonce la carte NFC incluse en tête des avantages', () => {
    expect(planHighlights({ ...base, includedCardProductCode: 'PVC_NFC' })[0]).toBe(
      'Carte de visite NFC incluse',
    );
    expect(planHighlights({ ...base, includedCardProductCode: 'PREMIUM_NFC' })[0]).toBe(
      'Carte de visite NFC premium incluse',
    );
  });

  it('calcule les mois offerts par le paiement annuel', () => {
    expect(yearlySavingMonths(base)).toBe(2);
    expect(yearlySavingMonths({ ...base, yearlyPrice: 36000 })).toBe(0);
    expect(yearlySavingMonths({ ...base, monthlyPrice: undefined })).toBe(0);
  });

  it('décrit les limites de l’offre telles que le backend les définit', () => {
    expect(planHighlights(base)).toEqual([
      'Jusqu’à 5 cartes numériques',
      '3 profils professionnels',
      'Modèles premium du Design Studio',
      'Statistiques sans limite d’historique',
    ]);
    expect(
      planHighlights({
        ...base,
        maxCards: 1,
        maxProfiles: 1,
        premiumTemplates: false,
        analyticsHistoryDays: 30,
      }),
    ).toEqual([
      '1 carte numérique',
      '1 profil professionnel',
      'Modèles gratuits du Design Studio',
      'Statistiques des 30 derniers jours',
    ]);
    expect(
      planHighlights({ ...base, perSeat: true, maxCards: 2, maxProfiles: 1 }).slice(0, 2),
    ).toEqual(['2 cartes par collaborateur', '1 profil par collaborateur']);
  });
});
