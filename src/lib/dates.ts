import type { DateRange } from '@/types/analytics';

const DAY_MS = 86_400_000;

/** Date UTC au format AAAA-MM-JJ (les statistiques du backend sont agrégées par jour UTC). */
export function toIsoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Jour local au format AAAA-MM-JJ (valeur d'un champ de date, dans le fuseau du navigateur). */
export function toLocalDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Les `days` derniers jours, aujourd'hui inclus. */
export function lastDays(days: number, today = new Date()): DateRange {
  return { from: toIsoDay(new Date(today.getTime() - (days - 1) * DAY_MS)), to: toIsoDay(today) };
}

/** Période de même durée, juste avant `range` (pour calculer une évolution). */
export function previousRange(range: DateRange): DateRange {
  const from = new Date(`${range.from}T00:00:00Z`).getTime();
  const to = new Date(`${range.to}T00:00:00Z`).getTime();
  const length = to - from + DAY_MS;
  return { from: toIsoDay(new Date(from - length)), to: toIsoDay(new Date(from - DAY_MS)) };
}
