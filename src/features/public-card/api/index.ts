import { env } from '@/config/env';
import { publicCardApi } from './public-card-api';
import { publicCardMock } from './public-card-mock';
import type { PublicCardService } from './public-card-service';

export const publicCardService: PublicCardService =
  env.dataSource === 'api' ? publicCardApi : publicCardMock;
