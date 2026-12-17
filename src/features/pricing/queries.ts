import { queryOptions } from '@tanstack/react-query';
import { pricingService } from './api';

// Catalogue public, rarement modifié : inutile de le recharger à chaque visite de la page.
const staleTime = 10 * 60_000;

export const plansQuery = () =>
  queryOptions({
    queryKey: ['pricing', 'plans'],
    queryFn: () => pricingService.plans(),
    staleTime,
  });

export const cardProductsQuery = () =>
  queryOptions({
    queryKey: ['pricing', 'card-products'],
    queryFn: () => pricingService.cardProducts(),
    staleTime,
  });

export const deliveryZonesQuery = () =>
  queryOptions({
    queryKey: ['pricing', 'delivery-zones'],
    queryFn: () => pricingService.deliveryZones(),
    staleTime,
  });
