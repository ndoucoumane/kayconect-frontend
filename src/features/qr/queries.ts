import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import type { QrSettings } from '@/types/qr';
import { qrService } from './api';

export const qrKeys = {
  all: ['qr'] as const,
  card: (cardId: string) => [...qrKeys.all, cardId] as const,
  image: (cardId: string, renderVersion: number) =>
    [...qrKeys.all, cardId, 'image', renderVersion] as const,
};

export const qrQuery = (cardId: string) =>
  queryOptions({ queryKey: qrKeys.card(cardId), queryFn: () => qrService.get(cardId) });

export function useUpdateQr(cardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: QrSettings) => qrService.update(cardId, settings),
    onSuccess: (qr) => queryClient.setQueryData(qrKeys.card(cardId), qr),
  });
}
