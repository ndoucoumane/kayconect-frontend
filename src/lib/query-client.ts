import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/services/api/api-error';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // Inutile de réessayer une erreur client (4xx) : seule une erreur réseau ou serveur peut être transitoire.
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.status !== null && error.status < 500)
            return false;
          return failureCount < 2;
        },
      },
    },
  });
}
