import { formatNumber } from '@/lib/format';
import type { Plan } from '@/types/pricing';

export type BillingPeriod = 'MONTHLY' | 'YEARLY';

/** 30 000 F CFA — montant en francs CFA (XOF), sans décimales. */
export function formatPrice(amount: number, currency = 'XOF') {
  return currency === 'XOF'
    ? `${formatNumber(amount)} F CFA`
    : `${formatNumber(amount)} ${currency}`;
}

export type DisplayedPrice = {
  /** « 3 000 F CFA », « 0 F CFA » ou « Sur devis ». */
  amount: string;
  /** « / mois », « / collaborateur / an »… */
  unit?: string | undefined;
  /** Équivalent mensuel d'un tarif annuel, ou rappel de la durée. */
  note?: string | undefined;
};

/** Périodicité souscriptible : une offre sans tarif mensuel n'est proposée qu'à l'année. */
export function effectivePeriod(plan: Plan, period: BillingPeriod): BillingPeriod {
  return period === 'MONTHLY' && plan.monthlyPrice === undefined ? 'YEARLY' : period;
}

/** Prix affiché d'une offre pour la périodicité choisie, à partir des valeurs du backend. */
export function displayedPrice(plan: Plan, period: BillingPeriod): DisplayedPrice {
  if (plan.quoteOnly) return { amount: 'Sur devis' };
  if (plan.free) return { amount: formatPrice(0, plan.currency), note: 'Sans limite de durée' };
  const seat = plan.perSeat ? ' / collaborateur' : '';
  if (effectivePeriod(plan, period) === 'YEARLY' && plan.yearlyPrice !== undefined) {
    return {
      amount: formatPrice(plan.yearlyPrice, plan.currency),
      unit: `${seat} / an`,
      note: `Soit ${formatPrice(Math.round(plan.yearlyPrice / 12), plan.currency)} par mois`,
    };
  }
  if (plan.monthlyPrice !== undefined) {
    return {
      amount: formatPrice(plan.monthlyPrice, plan.currency),
      unit: `${seat} / mois`,
      note: plan.yearlyPrice !== undefined ? 'Sans engagement, résiliable à l’échéance' : undefined,
    };
  }
  return { amount: 'Sur devis' };
}

/** Mois offerts par le paiement annuel (0 si le tarif annuel n'est pas avantageux). */
export function yearlySavingMonths(plan: Plan) {
  if (!plan.monthlyPrice || plan.yearlyPrice === undefined) return 0;
  return Math.floor((plan.monthlyPrice * 12 - plan.yearlyPrice) / plan.monthlyPrice);
}

/** « Carte de visite NFC incluse », d'après le support offert par l'offre (backend). */
export function includedCardLabel(plan: Plan): string | undefined {
  const code = plan.includedCardProductCode;
  if (!code) return undefined;
  return code.startsWith('PREMIUM') || code.startsWith('METAL')
    ? 'Carte de visite NFC premium incluse'
    : 'Carte de visite NFC incluse';
}

/** Avantages propres à une offre, déduits de ses limites (aucune promesse hors du backend). */
export function planHighlights(plan: Plan): string[] {
  const included = includedCardLabel(plan);
  const lines: string[] = included ? [included] : [];
  if (plan.perSeat) {
    lines.push(
      `${plan.maxCards} ${plan.maxCards > 1 ? 'cartes' : 'carte'} par collaborateur`,
      `${plan.maxProfiles} ${plan.maxProfiles > 1 ? 'profils' : 'profil'} par collaborateur`,
    );
  } else {
    if (plan.maxSeats) lines.push(`Jusqu’à ${plan.maxSeats} collaborateurs`);
    lines.push(
      plan.maxCards > 1 ? `Jusqu’à ${plan.maxCards} cartes numériques` : '1 carte numérique',
      plan.maxProfiles > 1
        ? `${plan.maxProfiles} profils professionnels`
        : '1 profil professionnel',
    );
  }
  lines.push(
    plan.premiumTemplates
      ? 'Modèles premium du Design Studio'
      : 'Modèles gratuits du Design Studio',
    plan.analyticsHistoryDays
      ? `Statistiques des ${plan.analyticsHistoryDays} derniers jours`
      : 'Statistiques sans limite d’historique',
  );
  return lines;
}

/** Inclus dans toutes les offres (fonctions livrées dans l'application). */
export const includedEverywhere = [
  'Lien permanent et QR Code personnalisable',
  'Enregistrement dans les contacts du téléphone (vCard)',
  'Formulaire « Laisser mes coordonnées »',
  'Carnet de contacts, notes et rappels',
  'Export CSV et vCard de vos contacts',
] as const;

/** Fonctions d'équipe des offres d'organisation (prises en charge par le backend). */
export const teamFeatures = [
  'Design aux couleurs de l’entreprise pour toute l’équipe',
  'Invitation et gestion des collaborateurs',
  'Contacts d’entreprise centralisés',
  'Statistiques par carte et par collaborateur',
] as const;
