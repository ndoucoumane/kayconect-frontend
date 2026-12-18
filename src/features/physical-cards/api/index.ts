import { USE_API } from '@/config/env';
import { physicalCardsApi } from './physical-cards-api';
import { physicalCardsMock } from './physical-cards-mock';
import type { PhysicalCardsService } from './physical-cards-service';

export const physicalCardsService: PhysicalCardsService = USE_API
  ? physicalCardsApi
  : physicalCardsMock;
