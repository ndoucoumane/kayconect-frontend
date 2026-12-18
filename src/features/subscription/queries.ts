import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { analyticsKeys } from '@/features/analytics/queries';
import type { BillingPeriod } from '@/types/subscription';
import { subscriptionServiceFor } from './api';

/** Portée d'un abonnement : personnel, ou une organisation (identifiant). */
const scopeKey = (organizationId?: string) => organizationId ?? 'me';

export const subscriptionKeys = {
  all: ['subscription'] as const,
  scope: (organizationId?: string) => ['subscription', scopeKey(organizationId)] as const,
  overview: (organizationId?: string) =>
    ['subscription', scopeKey(organizationId), 'overview'] as const,
  payments: (organizationId?: string) =>
    ['subscription', scopeKey(organizationId), 'payments'] as const,
  invoices: (organizationId?: string) =>
    ['subscription', scopeKey(organizationId), 'invoices'] as const,
};

export const subscriptionQuery = (organizationId?: string) =>
  queryOptions({
    queryKey: subscriptionKeys.overview(organizationId),
    queryFn: () => subscriptionServiceFor(organizationId).get(),
  });

export const paymentsQuery = (organizationId?: string) =>
  queryOptions({
    queryKey: subscriptionKeys.payments(organizationId),
    queryFn: () => subscriptionServiceFor(organizationId).payments(),
  });

export const invoicesQuery = (organizationId?: string) =>
  queryOptions({
    queryKey: subscriptionKeys.invoices(organizationId),
    queryFn: () => subscriptionServiceFor(organizationId).invoices(),
  });

/**
 * Historique de statistiques inclus dans l'offre personnelle (jours ; undefined : sans limite).
 * `ready` reste faux tant que l'offre n'est pas connue ; en cas d'échec, aucune limite n'est
 * appliquée côté frontend.
 */
export function useHistoryLimit() {
  const subscription = useQuery(subscriptionQuery());
  return {
    ready: !subscription.isPending,
    historyDays: subscription.data?.limits.analyticsHistoryDays,
  };
}

/** L'offre change : limites, consommation, commandes et statistiques accessibles sont relus. */
function useInvalidateSubscription(organizationId?: string) {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.scope(organizationId) }),
      queryClient.invalidateQueries({ queryKey: analyticsKeys.all }),
    ]);
}

export function useStartTrial(organizationId?: string) {
  const invalidate = useInvalidateSubscription(organizationId);
  return useMutation({
    mutationFn: ({ planCode, seats }: { planCode: string; seats?: number | undefined }) =>
      subscriptionServiceFor(organizationId).startTrial(planCode, seats),
    onSuccess: invalidate,
  });
}

export function useCheckout(organizationId?: string) {
  const invalidate = useInvalidateSubscription(organizationId);
  return useMutation({
    mutationFn: ({
      planCode,
      billingPeriod,
      seats,
    }: {
      planCode: string;
      billingPeriod: BillingPeriod;
      seats?: number | undefined;
    }) => subscriptionServiceFor(organizationId).checkout(planCode, billingPeriod, seats),
    onSuccess: invalidate,
  });
}

export function useCancelPayment(organizationId?: string) {
  const invalidate = useInvalidateSubscription(organizationId);
  return useMutation({
    mutationFn: (paymentId: string) =>
      subscriptionServiceFor(organizationId).cancelPayment(paymentId),
    onSuccess: invalidate,
  });
}

export function useCancelSubscription(organizationId?: string) {
  const invalidate = useInvalidateSubscription(organizationId);
  return useMutation({
    mutationFn: () => subscriptionServiceFor(organizationId).cancel(),
    onSuccess: invalidate,
  });
}

export function useResumeSubscription(organizationId?: string) {
  const invalidate = useInvalidateSubscription(organizationId);
  return useMutation({
    mutationFn: () => subscriptionServiceFor(organizationId).resume(),
    onSuccess: invalidate,
  });
}
