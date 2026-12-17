import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import type { CardLifecycleAction, CreateCardInput, UpdateCardInput } from '@/types/card';
import { cardsService } from './api';

export const cardKeys = {
  all: ['cards'] as const,
  list: () => [...cardKeys.all, 'list'] as const,
  detail: (cardId: string) => [...cardKeys.all, 'detail', cardId] as const,
  alias: (alias: string) => [...cardKeys.all, 'alias', alias] as const,
};

export const cardsListQuery = () =>
  queryOptions({ queryKey: cardKeys.list(), queryFn: () => cardsService.list() });

export const cardQuery = (cardId: string) =>
  queryOptions({ queryKey: cardKeys.detail(cardId), queryFn: () => cardsService.get(cardId) });

export const aliasAvailabilityQuery = (alias: string) =>
  queryOptions({
    queryKey: cardKeys.alias(alias),
    queryFn: () => cardsService.checkAlias(alias),
    staleTime: 10_000,
  });

/** Invalide tout ce qui dépend des cartes (listes, détails, tableau de bord). */
function useInvalidateCards() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: cardKeys.all });
}

export function useCreateCard() {
  const invalidate = useInvalidateCards();
  return useMutation({
    mutationFn: (input: CreateCardInput) => cardsService.create(input),
    onSuccess: invalidate,
  });
}

export function useUpdateCard(cardId: string) {
  const invalidate = useInvalidateCards();
  return useMutation({
    mutationFn: (input: UpdateCardInput) => cardsService.update(cardId, input),
    onSuccess: invalidate,
  });
}

export function useCardAction() {
  const invalidate = useInvalidateCards();
  return useMutation({
    mutationFn: ({ cardId, action }: { cardId: string; action: CardLifecycleAction }) =>
      cardsService.runAction(cardId, action),
    onSuccess: invalidate,
  });
}

export function useCardAlias(cardId: string) {
  const invalidate = useInvalidateCards();
  return useMutation({
    mutationFn: (alias: string | null) =>
      alias ? cardsService.changeAlias(cardId, alias) : cardsService.removeAlias(cardId),
    onSuccess: invalidate,
  });
}
