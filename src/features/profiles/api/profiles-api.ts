import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { Profile } from '@/types/profile';
import type { ProfilesService } from './profiles-service';

export const profilesApi: ProfilesService = {
  async get(profileId) {
    const { data } = await httpClient.get<Profile>(endpoints.profiles.detail(profileId));
    return data;
  },
};
