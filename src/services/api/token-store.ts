/**
 * Stockage des jetons d'authentification.
 *
 * - L'access token (15 min) reste uniquement en mémoire.
 * - Le refresh token (à usage unique, renouvelé à chaque rafraîchissement) est conservé dans
 *   localStorage si l'utilisateur a choisi « Rester connecté », sinon dans sessionStorage
 *   (effacé à la fermeture de l'onglet). Le backend n'utilisant pas de cookie, c'est le
 *   compromis retenu ; la protection contre le XSS (CSP, aucun HTML injecté) reste essentielle.
 */
const REFRESH_TOKEN_KEY = 'kayconnect.refreshToken';

let accessToken: string | null = null;

function storages(): Storage[] {
  const result: Storage[] = [];
  try {
    result.push(window.localStorage, window.sessionStorage);
  } catch {
    // Stockage indisponible (navigation privée stricte, cookies bloqués) : session en mémoire uniquement.
  }
  return result;
}

let memoryRefreshToken: string | null = null;

export const tokenStore = {
  getAccessToken: () => accessToken,

  getRefreshToken(): string | null {
    for (const storage of storages()) {
      try {
        const value = storage.getItem(REFRESH_TOKEN_KEY);
        if (value) return value;
      } catch {
        // ignoré : on essaie le stockage suivant
      }
    }
    return memoryRefreshToken;
  },

  /** Enregistre une nouvelle paire de jetons. `remember` : conserver la session après fermeture. */
  save(tokens: { accessToken: string; refreshToken: string }, remember: boolean) {
    accessToken = tokens.accessToken;
    memoryRefreshToken = tokens.refreshToken;
    const [local, session] = storages();
    try {
      (remember ? session : local)?.removeItem(REFRESH_TOKEN_KEY);
      (remember ? local : session)?.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
    } catch {
      // Stockage plein ou refusé : la session restera valable jusqu'au rechargement.
    }
  },

  /** Indique si le refresh token courant est conservé durablement (« Rester connecté »). */
  isRemembered(): boolean {
    try {
      return window.localStorage.getItem(REFRESH_TOKEN_KEY) !== null;
    } catch {
      return false;
    }
  },

  clear() {
    accessToken = null;
    memoryRefreshToken = null;
    for (const storage of storages()) {
      try {
        storage.removeItem(REFRESH_TOKEN_KEY);
      } catch {
        // ignoré
      }
    }
  },
};
