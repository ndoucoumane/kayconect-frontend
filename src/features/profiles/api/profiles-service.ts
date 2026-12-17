import type { Profile } from '@/types/profile';

export type ProfilesService = {
  get(profileId: string): Promise<Profile>;
};
