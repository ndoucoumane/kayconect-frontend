import { USE_API } from '@/config/env';
import { cardsApi } from './cards-api';
import { cardsMock } from './cards-mock';
import type { CardsService } from './cards-service';

export const cardsService: CardsService = USE_API ? cardsApi : cardsMock;
