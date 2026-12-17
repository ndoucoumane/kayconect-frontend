import { currentDemoAccountId } from '@/features/auth/api/auth-mock';
import { DEMO_ACCOUNT_ID, demoCards } from '@/mocks/demo-data';
import { ApiError } from '@/services/api/api-error';
import type { CardsService } from './cards-service';

const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 350;
const delay = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS));

/** Cartes de DÉMONSTRATION : seul le compte de démonstration en possède. */
export const cardsMock: CardsService = {
  async list({ status, page = 0, size = 50 } = {}) {
    await delay();
    const accountId = currentDemoAccountId();
    if (!accountId)
      throw new ApiError('Votre session a expiré. Veuillez vous reconnecter.', { status: 401 });
    const owned = accountId === DEMO_ACCOUNT_ID ? demoCards : [];
    const filtered = owned.filter((card) => !status || card.status === status);
    return {
      content: filtered.slice(page * size, (page + 1) * size),
      page,
      size,
      totalElements: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / size)),
    };
  },
};
