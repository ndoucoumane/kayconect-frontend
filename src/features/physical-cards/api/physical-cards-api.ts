import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { Page } from '@/types/common';
import type {
  CardOrder,
  IncludedCard,
  NfcChip,
  NfcSession,
  PhysicalCard,
} from '@/types/physical-card';
import type { PhysicalCardsService } from './physical-cards-service';

export const physicalCardsApi: PhysicalCardsService = {
  async placeOrder(input) {
    const { data } = await httpClient.post<CardOrder>(endpoints.cardOrders.list, input);
    return data;
  },

  async orders() {
    const { data } = await httpClient.get<Page<CardOrder>>(endpoints.cardOrders.list, {
      params: { size: 50 },
    });
    return data;
  },

  async order(orderId) {
    const { data } = await httpClient.get<CardOrder>(endpoints.cardOrders.detail(orderId));
    return data;
  },

  async cancelOrder(orderId) {
    const { data } = await httpClient.post<CardOrder>(endpoints.cardOrders.cancel(orderId));
    return data;
  },

  async includedCards() {
    const { data } = await httpClient.get<IncludedCard[]>(endpoints.cardOrders.includedCards);
    return data;
  },

  async placeIncludedOrder(grantId, input) {
    const { data } = await httpClient.post<CardOrder>(
      endpoints.cardOrders.includedCard(grantId),
      input,
    );
    return data;
  },

  async physicalCards() {
    const { data } = await httpClient.get<Page<PhysicalCard>>(endpoints.physicalCards, {
      params: { size: 100 },
    });
    return data;
  },

  async chips() {
    const { data } = await httpClient.get<Page<NfcChip>>(endpoints.nfc.chips, {
      params: { size: 100 },
    });
    return data;
  },

  async openNfcSession({ digitalCardId, physicalCardId }) {
    const { data } = await httpClient.post<NfcSession>(endpoints.nfc.sessions, {
      purpose: 'ASSOCIATE',
      digitalCardId: physicalCardId ? undefined : digitalCardId,
      physicalCardId,
    });
    return data;
  },

  async confirmNfcSession(session, chip) {
    const { data } = await httpClient.post<NfcChip>(endpoints.nfc.confirm(session.id), {
      token: session.token,
      uid: chip.uid,
      model: chip.model,
    });
    return data;
  },

  async deactivateChip(chipId, reason) {
    const { data } = await httpClient.post<NfcChip>(
      endpoints.nfc.deactivate(chipId),
      reason ? { reason } : undefined,
    );
    return data;
  },
};
