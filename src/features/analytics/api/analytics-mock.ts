import { demoCardAnalytics } from '@/mocks/demo-data';
import type { AnalyticsService } from './analytics-service';

const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 400;

/** Statistiques de DÉMONSTRATION, générées de façon déterministe. */
export const analyticsMock: AnalyticsService = {
  async forCard(cardId, { from, to }) {
    await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
    return demoCardAnalytics(cardId, from, to);
  },
};
