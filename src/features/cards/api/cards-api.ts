import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { AliasAvailability, Card } from '@/types/card';
import type { Page } from '@/types/common';
import type { CardsService } from './cards-service';

export const cardsApi: CardsService = {
  async list({ status, page = 0, size = 50 } = {}) {
    const { data } = await httpClient.get<Page<Card>>(endpoints.cards.list, {
      params: { status, page, size },
    });
    return data;
  },

  async get(cardId) {
    const { data } = await httpClient.get<Card>(endpoints.cards.detail(cardId));
    return data;
  },

  async create(input) {
    const { data } = await httpClient.post<Card>(endpoints.cards.list, input);
    return data;
  },

  async update(cardId, input) {
    const { data } = await httpClient.put<Card>(endpoints.cards.detail(cardId), input);
    return data;
  },

  async checkAlias(alias) {
    const { data } = await httpClient.get<AliasAvailability>(endpoints.cards.aliasAvailability, {
      params: { alias },
    });
    return data;
  },

  async changeAlias(cardId, alias) {
    const { data } = await httpClient.put<Card>(endpoints.cards.alias(cardId), { alias });
    return data;
  },

  async removeAlias(cardId) {
    const { data } = await httpClient.delete<Card>(endpoints.cards.alias(cardId));
    return data;
  },

  async runAction(cardId, action) {
    const { data } = await httpClient.post<Card>(endpoints.cards.action(cardId, action));
    return data;
  },
};
