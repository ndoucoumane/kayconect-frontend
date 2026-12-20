/**
 * Identifiants publics lisibles (alias de carte, identifiant de profil) :
 * mêmes règles que PublicSlugs côté backend.
 */
export const IDENTIFIER_MIN_LENGTH = 3;
export const IDENTIFIER_MAX_LENGTH = 63;

const RESERVED = new Set([
  'admin',
  'api',
  'app',
  'assets',
  'auth',
  'c',
  'card',
  'cards',
  'contact',
  'dashboard',
  'docs',
  'help',
  'kayconect',
  'kayconnect',
  'login',
  'logout',
  'me',
  'nfc',
  'org',
  'organization',
  'organizations',
  'p',
  'platform',
  'pricing',
  'privacy',
  'profile',
  'profiles',
  'qr',
  'register',
  'settings',
  'signup',
  'static',
  'support',
  'terms',
  'u',
  'user',
  'users',
  'www',
]);

/** Proposition à partir d'un texte : « Awa Diop » → « awa-diop ». */
export function suggestIdentifier(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, IDENTIFIER_MAX_LENGTH)
    .replace(/-+$/, '');
}

export type IdentifierProblem = { reason: 'INVALID_FORMAT' | 'RESERVED'; message: string };

/** Problème de format ou mot réservé, ou null si l'identifiant est acceptable (unicité à vérifier). */
export function checkIdentifier(value: string): IdentifierProblem | null {
  if (value.length < IDENTIFIER_MIN_LENGTH) {
    return { reason: 'INVALID_FORMAT', message: `Au moins ${IDENTIFIER_MIN_LENGTH} caractères.` };
  }
  if (value.length > IDENTIFIER_MAX_LENGTH) {
    return { reason: 'INVALID_FORMAT', message: `${IDENTIFIER_MAX_LENGTH} caractères au maximum.` };
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) {
    return {
      reason: 'INVALID_FORMAT',
      message:
        'Utilisez uniquement des lettres minuscules sans accent, des chiffres et des tirets.',
    };
  }
  if (RESERVED.has(value)) return { reason: 'RESERVED', message: 'Cet identifiant est réservé.' };
  return null;
}

/** Disponibilité renvoyée par le backend (alias de carte ou identifiant de profil). */
export type IdentifierAvailability = {
  available: boolean;
  reason?: 'INVALID_FORMAT' | 'RESERVED' | 'TAKEN' | undefined;
};
