import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import type { CardDesignInput } from '@/types/design';
import { designService } from './api';

export const designKeys = {
  all: ['design'] as const,
  templates: () => [...designKeys.all, 'templates'] as const,
  card: (cardId: string) => [...designKeys.all, 'card', cardId] as const,
};

export const templatesQuery = () =>
  queryOptions({
    queryKey: designKeys.templates(),
    queryFn: () => designService.listTemplates(),
    staleTime: 5 * 60_000,
  });

export const cardDesignQuery = (cardId: string) =>
  queryOptions({
    queryKey: designKeys.card(cardId),
    queryFn: () => designService.getCardDesign(cardId),
  });

export function useSaveCardDesign(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CardDesignInput) => designService.saveCardDesign(cardId, input),
    onSuccess: (design) => queryClient.setQueryData(designKeys.card(cardId), design),
  });
}

export function useResetCardDesign(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => designService.resetCardDesign(cardId),
    onSuccess: (design) => queryClient.setQueryData(designKeys.card(cardId), design),
  });
}
