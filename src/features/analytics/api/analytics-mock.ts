import { demoCardAnalytics } from '@/mocks/demo-data';
import type { AnalyticsService } from './analytics-service';

const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 400;

/** Statistiques de DÉMONSTRATION, générées de façon déterministe. */
export const analyticsMock: AnalyticsService = {
  async forCard(cardId, { from, to }) {
    await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
    return demoCardAnalytics(cardId, from, to);
  },

  async scans(cardId, { from, to }) {
    await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
    const analytics = demoCardAnalytics(cardId, from, to);
    const daily = analytics.series.map(({ period, totals }) => ({
      date: period,
      scans: totals.scans,
      qr: totals.qrScans,
      nfc: totals.nfcScans,
      link: totals.linkVisits,
      uniqueVisitors: totals.uniqueScanVisitors,
    }));
    const lastDay = daily.findLast((day) => day.scans > 0);
    return {
      cardId,
      from,
      to,
      totalScans: analytics.totals.scans,
      qrScans: analytics.totals.qrScans,
      nfcScans: analytics.totals.nfcScans,
      linkVisits: analytics.totals.linkVisits,
      uniqueDailyVisitors: daily.reduce((sum, day) => sum + day.uniqueVisitors, 0),
      excludedBots: analytics.excludedBots,
      excludedDuplicates: analytics.excludedDuplicates,
      lastScanAt: lastDay ? `${lastDay.date}T12:00:00Z` : undefined,
      daily,
    };
  },
};
