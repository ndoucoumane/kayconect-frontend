import { USE_API } from '@/config/env';
import { profilesApi } from './profiles-api';
import { profilesMock } from './profiles-mock';
import type { ProfilesService } from './profiles-service';

export const profilesService: ProfilesService = USE_API ? profilesApi : profilesMock;
