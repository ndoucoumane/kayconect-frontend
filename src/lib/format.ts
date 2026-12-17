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

/** 12 déc. — pour un jour AAAA-MM-JJ. */
export const formatShortDay = (isoDay: string) => shortDate.format(new Date(`${isoDay}T00:00:00Z`));
