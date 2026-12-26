const integer = new Intl.NumberFormat('fr-FR');
const compact = new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 0 });
const signedPercent = new Intl.NumberFormat('fr-FR', {
  style: 'percent',
  maximumFractionDigits: 0,
  signDisplay: 'exceptZero',
});
const longDate = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const dateTime = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
const shortDate = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

/** 1 284 — valeur exacte. */
export const formatNumber = (value: number) => integer.format(value);

/** 1,3 k — au-delà de 10 000, sinon valeur exacte (lisibilité des tuiles). */
export const formatCompact = (value: number) =>
  Math.abs(value) >= 10_000 ? compact.format(value) : integer.format(value);

export const formatPercent = (ratio: number) => percent.format(ratio);

/** +12 % / −8 % */
export const formatSignedPercent = (ratio: number) => signedPercent.format(ratio);

/** 12 décembre 2026 */
export const formatLongDate = (iso: string) => longDate.format(new Date(iso));

/** 17 décembre 2026 à 14:05 — heure locale de l'appareil. */
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));

/** 12 déc. — pour un jour AAAA-MM-JJ. */
export const formatShortDay = (isoDay: string) => shortDate.format(new Date(`${isoDay}T00:00:00Z`));

/** Numéro E.164 espacé pour la lecture : +221 77 123 45 67 (indicatifs d'Afrique de l'Ouest). */
export function formatPhone(value: string) {
  const match =
    /^\+(221|225|223|226|224|229|228|227|222|220|245)(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(value);
  return match ? `+${match[1]} ${match[2]} ${match[3]} ${match[4]} ${match[5]}` : value;
}

/** Initiales d'une personne (ex. « AD » pour Awa Diop). */
export function initials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}
