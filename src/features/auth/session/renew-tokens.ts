import { tokenStore } from '@/services/api/token-store';
import { loadAuthService } from '../api/load';

/**
 * Renouvellement de session sûr.
 *
 * Le backend fait tourner les refresh tokens et RÉVOQUE la session si un ancien jeton est réutilisé.
 * Deux renouvellements concurrents (double effet de React en développement, plusieurs onglets)
 * enverraient le même jeton deux fois et déconnecteraient l'utilisateur. D'où :
 * - un seul renouvellement à la fois dans l'onglet (promesse partagée) ;
 * - un verrou entre onglets (Web Locks API, si disponible), avec relecture du jeton le plus récent.
 */
let inFlight: Promise<string | null> | null = null;

async function renew(): Promise<string | null> {
  const refreshToken = tokenStore.getRefreshToken();
  if (!refreshToken) return null;
  try {
    const remember = tokenStore.isRemembered();
    const authService = await loadAuthService();
    const tokens = await authService.refresh(refreshToken);
    tokenStore.save(tokens, remember);
    return tokens.accessToken;
  } catch {
    tokenStore.clear();
    return null;
  }
}

function withCrossTabLock(task: () => Promise<string | null>) {
  const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
  return locks ? locks.request('kayconnect-token-refresh', task) : task();
}

export function renewTokens(): Promise<string | null> {
  inFlight ??= withCrossTabLock(renew).finally(() => {
    inFlight = null;
  });
  return inFlight;
}
