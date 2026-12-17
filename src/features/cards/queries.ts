import { queryOptions } from '@tanstack/react-query';
import { cardsService } from './api';

export const cardKeys = {
  all: ['cards'] as const,
  list: () => [...cardKeys.all, 'list'] as const,
};

export const cardsListQuery = () =>
  queryOptions({ queryKey: cardKeys.list(), queryFn: () => cardsService.list() });
