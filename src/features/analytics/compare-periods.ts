import type { UseQueryResult } from '@tanstack/react-query';
import { toApiError } from '@/services/api/api-error';
import type { CardAnalytics } from '@/types/analytics';
import { aggregateAnalytics, type AggregatedAnalytics } from './aggregate';

/** Refus du backend : la période demandée dépasse l'historique inclus dans l'offre (30 jours en Gratuit). */
export const HISTORY_LIMITED = 'ANALYTICS_HISTORY_LIMITED';

export type PeriodComparison = {
  isPending: boolean;
  /** Erreur sur la période affichée : les indicateurs ne peuvent pas être montrés. */
  error: Error | null;
  refetch: () => void;
  currentItems: CardAnalytics[];
  current: AggregatedAnalytics;
  /** Période précédente, ou null si elle est indisponible : les évolutions ne sont pas affichées. */
  previous: AggregatedAnalytics | null;
  /** Message du backend quand la comparaison est absente parce que l'offre limite l'historique. */
  previousLimit: string | null;
};

const dataOf = (results: UseQueryResult<CardAnalytics>[]) =>
  results.flatMap((result) => (result.data ? [result.data] : []));

/**
 * Combine des requêtes alternant [période affichée, période précédente] pour chaque carte.
 * Un échec sur la période précédente (historique limité par l'offre) retire seulement l'évolution.
 */
export function comparePeriods(results: UseQueryResult<CardAnalytics>[]): PeriodComparison {
  const currentResults = results.filter((_, index) => index % 2 === 0);
  const previousResults = results.filter((_, index) => index % 2 === 1);
  const previousErrors = previousResults.flatMap((result) =>
    result.error ? [toApiError(result.error)] : [],
  );
  const currentItems = dataOf(currentResults);
  return {
    isPending: results.some((result) => result.isPending),
    error: currentResults.find((result) => result.error)?.error ?? null,
    refetch: () => results.forEach((result) => void result.refetch()),
    currentItems,
    current: aggregateAnalytics(currentItems),
    previous: previousErrors.length > 0 ? null : aggregateAnalytics(dataOf(previousResults)),
    previousLimit: previousErrors.find((error) => error.code === HISTORY_LIMITED)?.message ?? null,
  };
}
