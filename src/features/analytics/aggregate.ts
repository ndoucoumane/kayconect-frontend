import type { AnalyticsTotals, CardAnalytics } from '@/types/analytics';

export const emptyTotals = (): AnalyticsTotals => ({
  scans: 0,
  qrScans: 0,
  nfcScans: 0,
  linkVisits: 0,
  views: 0,
  phoneClicks: 0,
  whatsappClicks: 0,
  emailClicks: 0,
  websiteClicks: 0,
  vcardDownloads: 0,
  shares: 0,
  clicks: 0,
  uniqueScanVisitors: 0,
  uniqueViewVisitors: 0,
});

type CountKey = Exclude<keyof AnalyticsTotals, 'clickThroughRate'>;

function add(a: AnalyticsTotals, b: AnalyticsTotals): AnalyticsTotals {
  const result = { ...a };
  for (const key of Object.keys(emptyTotals()) as CountKey[]) result[key] = a[key] + (b[key] ?? 0);
  return result;
}

export type AggregatedAnalytics = {
  totals: AnalyticsTotals;
  /** Série quotidienne, toutes cartes confondues, triée par date. */
  series: { period: string; totals: AnalyticsTotals }[];
};

/** Additionne les indicateurs de plusieurs cartes, jour par jour. */
export function aggregateAnalytics(items: CardAnalytics[]): AggregatedAnalytics {
  const byPeriod = new Map<string, AnalyticsTotals>();
  let totals = emptyTotals();
  for (const item of items) {
    totals = add(totals, item.totals);
    for (const point of item.series) {
      byPeriod.set(point.period, add(byPeriod.get(point.period) ?? emptyTotals(), point.totals));
    }
  }
  totals.clickThroughRate = totals.views > 0 ? totals.clicks / totals.views : undefined;
  const series = [...byPeriod.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([period, value]) => ({ period, totals: value }));
  return { totals, series };
}

/** Évolution relative ; null si la période précédente est vide (pas de pourcentage trompeur). */
export function relativeChange(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return (current - previous) / previous;
}
