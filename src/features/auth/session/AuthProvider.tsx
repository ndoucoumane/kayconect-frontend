import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { setAuthHandlers } from '@/services/api/auth-handlers';
import { tokenStore } from '@/services/api/token-store';
import type { Account } from '@/types/auth';
import { loadAuthService } from '../api/load';
import { AuthContext, type AuthContextValue, type AuthStatus } from './auth-context';
import { renewTokens } from './renew-tokens';

/** Session utilisateur : restauration au démarrage, connexion, déconnexion, expiration. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(() =>
    tokenStore.getRefreshToken() ? 'loading' : 'anonymous',
  );
  const [account, setAccount] = useState<Account | null>(null);

  const signOutLocally = useCallback(() => {
    tokenStore.clear();
    setAccount(null);
    setStatus('anonymous');
  }, []);

  useEffect(() => {
    setAuthHandlers({ refresh: renewTokens, onSessionExpired: signOutLocally });
    return () => setAuthHandlers(null);
  }, [signOutLocally]);

  // Restauration de la session au chargement de l'application.
  useEffect(() => {
    if (!tokenStore.getRefreshToken()) return;
    let cancelled = false;
    (async () => {
      const accessToken = await renewTokens();
      if (!accessToken) {
        if (!cancelled) signOutLocally();
        return;
      }
      try {
        const current = await (await loadAuthService()).getCurrentAccount();
        if (!cancelled) {
          setAccount(current);
          setStatus('authenticated');
        }
      } catch {
        if (!cancelled) signOutLocally();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [signOutLocally]);

  const login = useCallback<AuthContextValue['login']>(async ({ email, password, remember }) => {
    const authService = await loadAuthService();
    const tokens = await authService.login({ email: email.trim(), password });
    tokenStore.save(tokens, remember);
    try {
      const current = await authService.getCurrentAccount();
      setAccount(current);
      setStatus('authenticated');
      return current;
    } catch (error) {
      tokenStore.clear();
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = tokenStore.getRefreshToken();
    signOutLocally();
    if (refreshToken) {
      // La session locale est fermée quoi qu'il arrive ; la révocation serveur est au mieux.
      await loadAuthService()
        .then((authService) => authService.logout(refreshToken))
        .catch(() => undefined);
    }
  }, [signOutLocally]);

  const refreshAccount = useCallback(async () => {
    setAccount(await (await loadAuthService()).getCurrentAccount());
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, account, login, logout, refreshAccount }),
    [status, account, login, logout, refreshAccount],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
