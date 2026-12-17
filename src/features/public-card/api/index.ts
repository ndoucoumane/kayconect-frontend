import { USE_API } from '@/config/env';
import { publicCardApi } from './public-card-api';
import { publicCardMock } from './public-card-mock';
import type { PublicCardService } from './public-card-service';

export const publicCardService: PublicCardService = USE_API ? publicCardApi : publicCardMock;
