import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { Card } from '@/types/card';
import type { Page } from '@/types/common';
import type { CardsService } from './cards-service';

export const cardsApi: CardsService = {
  async list({ status, page = 0, size = 50 } = {}) {
    const { data } = await httpClient.get<Page<Card>>(endpoints.cards.list, {
      params: { status, page, size },
    });
    return data;
  },
};
