import { queryOptions } from '@tanstack/react-query';
import { lastDays } from '@/lib/dates';
import { ApiError } from '@/services/api/api-error';
import type { DateRange } from '@/types/analytics';
import { analyticsService } from './api';

export const analyticsKeys = {
  all: ['analytics'] as const,
  card: (cardId: string, range: DateRange) =>
    [...analyticsKeys.all, cardId, range.from, range.to] as const,
  scans: (cardId: string, range: DateRange) =>
    [...analyticsKeys.all, 'scans', cardId, range.from, range.to] as const,
};

export const scanStatisticsQuery = (cardId: string, range: DateRange) =>
  queryOptions({
    queryKey: analyticsKeys.scans(cardId, range),
    queryFn: () => analyticsService.scans(cardId, range),
    staleTime: 5 * 60_000,
  });

/**
 * Indicateurs d'une carte. Avec `historyDays` (limite de l'offre), une période qui commence avant
 * l'historique accessible est refusée sans appel réseau, avec le code et le message du backend
 * (ANALYTICS_HISTORY_LIMITED) : la page l'affiche comme une limite d'offre, pas comme une panne.
 */
export const cardAnalyticsQuery = (cardId: string, range: DateRange, historyDays?: number) =>
  queryOptions({
    queryKey: [...analyticsKeys.card(cardId, range), historyDays ?? null] as const,
    queryFn: () => {
      if (historyDays && range.from < lastDays(historyDays).from) {
        return Promise.reject(
          new ApiError(
            `Votre offre donne accès aux ${historyDays} derniers jours de statistiques : passez à une offre supérieure.`,
            { status: 422, code: 'ANALYTICS_HISTORY_LIMITED' },
          ),
        );
      }
      return analyticsService.forCard(cardId, range);
    },
    staleTime: 5 * 60_000,
  });
