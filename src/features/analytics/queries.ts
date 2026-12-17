import { queryOptions } from '@tanstack/react-query';
import type { DateRange } from '@/types/analytics';
import { analyticsService } from './api';

export const analyticsKeys = {
  all: ['analytics'] as const,
  card: (cardId: string, range: DateRange) =>
    [...analyticsKeys.all, cardId, range.from, range.to] as const,
};

export const cardAnalyticsQuery = (cardId: string, range: DateRange) =>
  queryOptions({
    queryKey: analyticsKeys.card(cardId, range),
    queryFn: () => analyticsService.forCard(cardId, range),
    staleTime: 5 * 60_000,
  });
