import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { CardAnalytics } from '@/types/analytics';
import type { AnalyticsService } from './analytics-service';

export const analyticsApi: AnalyticsService = {
  async forCard(cardId, { from, to }) {
    const { data } = await httpClient.get<CardAnalytics>(endpoints.cards.analytics(cardId), {
      params: { from, to, granularity: 'DAY' },
    });
    return data;
  },
};
