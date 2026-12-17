/**
 * Branchement entre la session (AuthProvider) et le client HTTP, sans dépendre d'axios :
 * le provider peut ainsi l'enregistrer dès le démarrage sans charger la couche réseau.
 */
type AuthHandlers = {
  /** Obtient un nouvel access token (rotation du refresh token). Renvoie null en cas d'échec. */
  refresh: () => Promise<string | null>;
  /** Appelé lorsque la session ne peut pas être renouvelée. */
  onSessionExpired: () => void;
};

let authHandlers: AuthHandlers | null = null;

export function setAuthHandlers(handlers: AuthHandlers | null) {
  authHandlers = handlers;
}

export function getAuthHandlers() {
  return authHandlers;
}
