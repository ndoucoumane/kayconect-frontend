import { demoProfiles } from '@/mocks/demo-data';
import { ApiError } from '@/services/api/api-error';
import type { ProfilesService } from './profiles-service';

const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 250;

export const profilesMock: ProfilesService = {
  async get(profileId) {
    await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
    const profile = demoProfiles.find((item) => item.id === profileId);
    if (!profile) throw new ApiError('Profil introuvable.', { status: 404, code: 'NOT_FOUND' });
    return profile;
  },
};
