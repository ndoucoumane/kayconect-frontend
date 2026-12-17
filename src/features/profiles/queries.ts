import { queryOptions } from '@tanstack/react-query';
import { profilesService } from './api';

export const profileKeys = {
  all: ['profiles'] as const,
  detail: (profileId: string) => [...profileKeys.all, profileId] as const,
};

export const profileQuery = (profileId: string) =>
  queryOptions({
    queryKey: profileKeys.detail(profileId),
    queryFn: () => profilesService.get(profileId),
  });
