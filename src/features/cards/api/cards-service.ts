import type { Card, CardStatus } from '@/types/card';
import type { Page } from '@/types/common';

export type CardListParams = { status?: CardStatus | undefined; page?: number; size?: number };

export type CardsService = {
  /** Mes cartes : la carte principale en premier, puis par date de création. */
  list(params?: CardListParams): Promise<Page<Card>>;
};
