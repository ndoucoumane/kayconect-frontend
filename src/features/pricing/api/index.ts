import { USE_API } from '@/config/env';
import { pricingApi } from './pricing-api';
import { pricingMock } from './pricing-mock';
import type { PricingService } from './pricing-service';

export const pricingService: PricingService = USE_API ? pricingApi : pricingMock;
