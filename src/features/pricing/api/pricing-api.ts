import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { CardProduct, DeliveryZone, Plan } from '@/types/pricing';
import type { PricingService } from './pricing-service';

export const pricingApi: PricingService = {
  async plans() {
    const { data } = await httpClient.get<Plan[]>(endpoints.public.plans, { skipAuth: true });
    return data;
  },

  async cardProducts() {
    const { data } = await httpClient.get<CardProduct[]>(endpoints.public.cardProducts, {
      skipAuth: true,
    });
    return data;
  },

  async deliveryZones() {
    const { data } = await httpClient.get<DeliveryZone[]>(endpoints.public.deliveryZones, {
      skipAuth: true,
    });
    return data;
  },
};
