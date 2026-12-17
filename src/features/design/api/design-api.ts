import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { CardDesign, DesignTemplate } from '@/types/design';
import type { DesignService } from './design-service';

export const designApi: DesignService = {
  async listTemplates() {
    const { data } = await httpClient.get<DesignTemplate[]>(endpoints.design.templates);
    return data;
  },

  async getCardDesign(cardId) {
    const { data } = await httpClient.get<CardDesign>(endpoints.design.card(cardId));
    return data;
  },

  async saveCardDesign(cardId, input) {
    const { data } = await httpClient.put<CardDesign>(endpoints.design.card(cardId), input);
    return data;
  },

  async resetCardDesign(cardId) {
    await httpClient.delete(endpoints.design.card(cardId));
    return designApi.getCardDesign(cardId);
  },
};
