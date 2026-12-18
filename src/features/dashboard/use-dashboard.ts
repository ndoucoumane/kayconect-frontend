import { useQueries, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { comparePeriods } from '@/features/analytics/compare-periods';
import { cardAnalyticsQuery } from '@/features/analytics/queries';
import { hasBeenPublished, pickFeaturedCard } from '@/features/cards/card-status';
import { cardsListQuery } from '@/features/cards/queries';
import { profileQuery } from '@/features/profiles/queries';
import { lastDays, previousRange } from '@/lib/dates';
import { useHistoryLimit } from '@/features/subscription/queries';

export const DASHBOARD_PERIOD_DAYS = 30;

/** Données de la vue d'ensemble : cartes, carte mise en avant, indicateurs agrégés sur 30 jours. */
export function useDashboard() {
  const current = useMemo(() => lastDays(DASHBOARD_PERIOD_DAYS), []);
  const previous = useMemo(() => previousRange(current), [current]);

  const cardsQuery = useQuery(cardsListQuery());
  const cards = useMemo(() => cardsQuery.data?.content ?? [], [cardsQuery.data]);
  const featured = pickFeaturedCard(cards);
  const published = cards.filter(hasBeenPublished);

  const featuredProfile = useQuery({
    ...profileQuery(featured?.profileId ?? ''),
    enabled: Boolean(featured),
  });

  const limit = useHistoryLimit();
  const combined = useQueries({
    // Pas de requête tant que la limite d'historique de l'offre n'est pas connue.
    queries: limit.ready
      ? published.flatMap((card) => [
          cardAnalyticsQuery(card.id, current, limit.historyDays),
          cardAnalyticsQuery(card.id, previous, limit.historyDays),
        ])
      : [],
    combine: comparePeriods,
  });

  // En attente tant que la limite de l'offre n'est pas connue (aucune requête lancée).
  const analytics = { ...combined, isPending: combined.isPending || !limit.ready };

  return {
    period: current,
    cardsQuery,
    cards,
    featured,
    featuredProfile,
    hasPublishedCards: published.length > 0,
    analytics,
  };
}
