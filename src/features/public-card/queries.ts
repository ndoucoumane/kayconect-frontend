import { queryOptions } from '@tanstack/react-query';
import { ApiError } from '@/services/api/api-error';
import { publicCardService } from './api';

export const publicCardQuery = (publicId: string) =>
  queryOptions({
    queryKey: ['public-card', publicId] as const,
    queryFn: () => publicCardService.get(publicId),
    // Une carte indisponible (404) ne le deviendra pas en réessayant aussitôt.
    retry: (failureCount, error) =>
      !(error instanceof ApiError && error.status === 404) && failureCount < 2,
    // Le backend ne met pas cette page en cache : une carte suspendue doit disparaître immédiatement.
    staleTime: 0,
  });
