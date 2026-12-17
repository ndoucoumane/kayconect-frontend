import { useQueries, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { hasBeenPublished } from '@/features/cards/card-status';
import { cardsListQuery } from '@/features/cards/queries';
import { lastDays, previousRange } from '@/lib/dates';
import { aggregateAnalytics } from './aggregate';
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

  const analytics = useQueries({
    queries: selected.flatMap((card) => [
      cardAnalyticsQuery(card.id, current),
      cardAnalyticsQuery(card.id, previous),
    ]),
    combine: (results) => {
      const currentItems = results
        .filter((_, index) => index % 2 === 0)
        .flatMap((result) => (result.data ? [result.data] : []));
      const previousItems = results
        .filter((_, index) => index % 2 === 1)
        .flatMap((result) => (result.data ? [result.data] : []));
      const countries = new Map<string, number>();
      for (const item of currentItems) {
        for (const [code, value] of Object.entries(item.countries))
          countries.set(code, (countries.get(code) ?? 0) + value);
      }
      return {
        isPending: results.some((result) => result.isPending),
        isError: results.some((result) => result.isError),
        refetch: () => results.forEach((result) => void result.refetch()),
        current: aggregateAnalytics(currentItems),
        previous: aggregateAnalytics(previousItems),
        perCard: currentItems,
        excluded: currentItems.reduce(
          (sum, item) => sum + item.excludedBots + item.excludedDuplicates,
          0,
        ),
        countries: [...countries.entries()].sort((a, b) => b[1] - a[1]),
      };
    },
  });

  return { range: current, cardsQuery, published, analytics };
}
