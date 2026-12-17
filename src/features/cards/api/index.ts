import { env } from '@/config/env';
import { cardsApi } from './cards-api';
import { cardsMock } from './cards-mock';
import type { CardsService } from './cards-service';

export const cardsService: CardsService = env.dataSource === 'api' ? cardsApi : cardsMock;
