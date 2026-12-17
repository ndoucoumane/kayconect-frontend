import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/features/auth/api';
import { useAuth } from '@/features/auth/session/use-auth';
import type { AccountUpdateInput } from '@/types/auth';

export const accountKeys = {
  sessions: ['account', 'sessions'] as const,
};

/** Appareils connectés au compte, le plus récemment utilisé en premier. */
export const sessionsQuery = () =>
  queryOptions({ queryKey: accountKeys.sessions, queryFn: () => authService.listSessions() });

/** Enregistre les informations personnelles puis recharge le compte affiché dans l'espace. */
export function useUpdateAccount() {
  const { refreshAccount } = useAuth();
  return useMutation({
    mutationFn: (input: AccountUpdateInput) => authService.updateAccount(input),
    onSuccess: () => refreshAccount(),
  });
}

export function useChangePassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      currentPassword,
      newPassword,
    }: {
      currentPassword: string;
      newPassword: string;
    }) => authService.changePassword(currentPassword, newPassword),
    // Le backend déconnecte les autres appareils.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: accountKeys.sessions }),
  });
}

export function useRevokeSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => authService.revokeSession(sessionId),
    onSettled: () => queryClient.invalidateQueries({ queryKey: accountKeys.sessions }),
  });
}
