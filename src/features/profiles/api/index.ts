import { env } from '@/config/env';
import { profilesApi } from './profiles-api';
import { profilesMock } from './profiles-mock';
import type { ProfilesService } from './profiles-service';

export const profilesService: ProfilesService =
  env.dataSource === 'api' ? profilesApi : profilesMock;
