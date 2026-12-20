/**
 * Après un déploiement, les fichiers JavaScript de l'ancienne version disparaissent : une page
 * chargée à la demande échoue alors à se charger. Un seul rechargement suffit à récupérer la
 * nouvelle version ; la date du dernier essai évite une boucle si le serveur est vraiment en panne.
 */
const STORAGE_KEY = 'kayconnect.reload-after-deploy';
const RETRY_WINDOW_MS = 10_000;

const CHUNK_ERROR =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS/i;

export function isChunkLoadError(error: unknown): boolean {
  return error instanceof Error && CHUNK_ERROR.test(error.message);
}

/** Recharge la page une fois ; renvoie false si un rechargement vient déjà d'être tenté. */
export function reloadOnce(): boolean {
  try {
    const last = Number(window.sessionStorage.getItem(STORAGE_KEY) ?? 0);
    if (Date.now() - last < RETRY_WINDOW_MS) return false;
    window.sessionStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // Stockage indisponible : on recharge quand même, l'utilisateur garde le bouton en cas d'échec.
  }
  window.location.reload();
  return true;
}
