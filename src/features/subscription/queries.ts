import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { analyticsKeys } from '@/features/analytics/queries';
import type { BillingPeriod } from '@/types/subscription';
import { subscriptionService } from './api';

export const subscriptionKeys = {
  all: ['subscription'] as const,
  overview: ['subscription', 'overview'] as const,
  payments: ['subscription', 'payments'] as const,
  invoices: ['subscription', 'invoices'] as const,
};

export const subscriptionQuery = () =>
  queryOptions({ queryKey: subscriptionKeys.overview, queryFn: () => subscriptionService.get() });

export const paymentsQuery = () =>
  queryOptions({
    queryKey: subscriptionKeys.payments,
    queryFn: () => subscriptionService.payments(),
  });

export const invoicesQuery = () =>
  queryOptions({
    queryKey: subscriptionKeys.invoices,
    queryFn: () => subscriptionService.invoices(),
  });

/**
 * Historique de statistiques inclus dans l'offre (jours ; undefined : sans limite). `ready` reste faux
 * tant que l'offre n'est pas connue ; en cas d'échec, aucune limite n'est appliquée côté frontend.
 */
export function useHistoryLimit() {
  const subscription = useQuery(subscriptionQuery());
  return {
    ready: !subscription.isPending,
    historyDays: subscription.data?.limits.analyticsHistoryDays,
  };
}

/** L'offre change : limites, consommation, commandes et statistiques accessibles sont relus. */
function useInvalidateSubscription() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.all }),
      queryClient.invalidateQueries({ queryKey: analyticsKeys.all }),
    ]);
}

export function useStartTrial() {
  const invalidate = useInvalidateSubscription();
  return useMutation({
    mutationFn: (planCode: string) => subscriptionService.startTrial(planCode),
    onSuccess: invalidate,
  });
}

export function useCheckout() {
  const invalidate = useInvalidateSubscription();
  return useMutation({
    mutationFn: ({ planCode, billingPeriod }: { planCode: string; billingPeriod: BillingPeriod }) =>
      subscriptionService.checkout(planCode, billingPeriod),
    onSuccess: invalidate,
  });
}

export function useCancelPayment() {
  const invalidate = useInvalidateSubscription();
  return useMutation({
    mutationFn: (paymentId: string) => subscriptionService.cancelPayment(paymentId),
    onSuccess: invalidate,
  });
}

export function useCancelSubscription() {
  const invalidate = useInvalidateSubscription();
  return useMutation({ mutationFn: () => subscriptionService.cancel(), onSuccess: invalidate });
}

export function useResumeSubscription() {
  const invalidate = useInvalidateSubscription();
  return useMutation({ mutationFn: () => subscriptionService.resume(), onSuccess: invalidate });
}
