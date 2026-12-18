import { USE_API } from '@/config/env';
import { subscriptionApi, subscriptionApiFor } from './subscription-api';
import { subscriptionMock, subscriptionMockFor } from './subscription-mock';
import type { SubscriptionService } from './subscription-service';

/** Abonnement personnel du compte connecté. */
export const subscriptionService: SubscriptionService = USE_API
  ? subscriptionApi
  : subscriptionMock;

/** Abonnement d'une organisation (propriétaires uniquement), ou personnel sans identifiant. */
export const subscriptionServiceFor = (organizationId?: string): SubscriptionService =>
  organizationId
    ? USE_API
      ? subscriptionApiFor(organizationId)
      : subscriptionMockFor(organizationId)
    : subscriptionService;
