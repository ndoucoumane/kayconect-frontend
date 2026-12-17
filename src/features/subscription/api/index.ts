import { USE_API } from '@/config/env';
import { subscriptionApi } from './subscription-api';
import { subscriptionMock } from './subscription-mock';
import type { SubscriptionService } from './subscription-service';

export const subscriptionService: SubscriptionService = USE_API
  ? subscriptionApi
  : subscriptionMock;
