import { useQueries, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { hasBeenPublished } from '@/features/cards/card-status';
import { cardsListQuery } from '@/features/cards/queries';
import { lastDays, previousRange } from '@/lib/dates';
import { useHistoryLimit } from '@/features/subscription/queries';
import { comparePeriods } from './compare-periods';
import { cardAnalyticsQuery } from './queries';

export const PERIOD_OPTIONS = [7, 30, 90] as const;
export type PeriodDays = (typeof PERIOD_OPTIONS)[number];

/** Indicateurs agrégés pour une carte (ou toutes les cartes publiées) sur une période. */
export function useStatistics(cardId: string | undefined, days: PeriodDays) {
  const current = useMemo(() => lastDays(days), [days]);
  const previous = useMemo(() => previousRange(current), [current]);
  const cardsQuery = useQuery(cardsListQuery());
  const published = useMemo(
    () => (cardsQuery.data?.content ?? []).filter(hasBeenPublished),
    [cardsQuery.data],
  );
  const selected = cardId ? published.filter((card) => card.id === cardId) : published;

  const limit = useHistoryLimit();
  const combined = useQueries({
    // Pas de requête tant que la limite d'historique de l'offre n'est pas connue.
    queries: limit.ready
      ? selected.flatMap((card) => [
          cardAnalyticsQuery(card.id, current, limit.historyDays),
          cardAnalyticsQuery(card.id, previous, limit.historyDays),
        ])
      : [],
    combine: (results) => {
      const comparison = comparePeriods(results);
      const currentItems = comparison.currentItems;
      const countries = new Map<string, number>();
      for (const item of currentItems) {
        for (const [code, value] of Object.entries(item.countries))
          countries.set(code, (countries.get(code) ?? 0) + value);
      }
      return {
        ...comparison,
        perCard: currentItems,
        excluded: currentItems.reduce(
          (sum, item) => sum + item.excludedBots + item.excludedDuplicates,
          0,
        ),
        countries: [...countries.entries()].sort((a, b) => b[1] - a[1]),
      };
    },
  });

  // En attente tant que la limite de l'offre n'est pas connue (aucune requête lancée).
  const analytics = { ...combined, isPending: combined.isPending || !limit.ready };
  return { range: current, cardsQuery, published, analytics };
}
