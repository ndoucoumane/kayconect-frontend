import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  CardOrderInput,
  ChipModel,
  IncludedCardOrderInput,
  NfcSession,
} from '@/types/physical-card';
import { physicalCardsService } from './api';

export const physicalCardKeys = {
  all: ['physical-cards'] as const,
  orders: ['physical-cards', 'orders'] as const,
  order: (orderId: string) => ['physical-cards', 'orders', orderId] as const,
  included: ['physical-cards', 'included'] as const,
  cards: ['physical-cards', 'cards'] as const,
  chips: ['physical-cards', 'chips'] as const,
};

export const cardOrdersQuery = () =>
  queryOptions({ queryKey: physicalCardKeys.orders, queryFn: () => physicalCardsService.orders() });

export const cardOrderQuery = (orderId: string) =>
  queryOptions({
    queryKey: physicalCardKeys.order(orderId),
    queryFn: () => physicalCardsService.order(orderId),
  });

export const includedCardsQuery = () =>
  queryOptions({
    queryKey: physicalCardKeys.included,
    queryFn: () => physicalCardsService.includedCards(),
  });

export const physicalCardsQuery = () =>
  queryOptions({
    queryKey: physicalCardKeys.cards,
    queryFn: () => physicalCardsService.physicalCards(),
  });

export const nfcChipsQuery = () =>
  queryOptions({ queryKey: physicalCardKeys.chips, queryFn: () => physicalCardsService.chips() });

function useInvalidate() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: physicalCardKeys.all });
}

export function usePlaceOrder() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: CardOrderInput) => physicalCardsService.placeOrder(input),
    onSuccess: invalidate,
  });
}

export function usePlaceIncludedOrder() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ grantId, input }: { grantId: string; input: IncludedCardOrderInput }) =>
      physicalCardsService.placeIncludedOrder(grantId, input),
    onSuccess: invalidate,
  });
}

export function useCancelOrder() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (orderId: string) => physicalCardsService.cancelOrder(orderId),
    onSuccess: invalidate,
  });
}

export function useOpenNfcSession() {
  return useMutation({
    mutationFn: (target: { digitalCardId: string; physicalCardId?: string | undefined }) =>
      physicalCardsService.openNfcSession(target),
  });
}

export function useConfirmNfcSession() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({
      session,
      uid,
      model,
    }: {
      session: Pick<NfcSession, 'id' | 'token'>;
      uid: string;
      model: ChipModel;
    }) => physicalCardsService.confirmNfcSession(session, { uid, model }),
    onSuccess: invalidate,
  });
}

export function useDeactivateChip() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ chipId, reason }: { chipId: string; reason?: string | undefined }) =>
      physicalCardsService.deactivateChip(chipId, reason),
    onSuccess: invalidate,
  });
}
