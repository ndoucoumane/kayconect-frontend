/**
 * Politique de mot de passe, alignée sur la PasswordPolicy du backend (le serveur reste l'arbitre final).
 * Sans dépendance : utilisable aussi par le service de démonstration chargé au démarrage.
 */
export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 128;

const COMMON_PASSWORDS = new Set([
  '1234567890',
  '12345678910',
  '0123456789',
  '123456789a',
  'azertyuiop',
  'qwertyuiop',
  'motdepasse',
  'motdepasse1',
  'motdepasse123',
  'password12',
  'password123',
  'password1234',
  'passw0rd123',
  'iloveyou12',
  'abcdefghij',
  '1q2w3e4r5t',
  'qwerty1234',
  'azerty1234',
  'senegal2024',
  'senegal2025',
  'senegal2026',
  'kayconect',
  'kayconect123',
  'kayconnect',
  'kayconnect123',
  'bienvenue1',
  'bienvenue123',
  'welcome123',
  'admin12345',
  'changeme123',
]);

export type PasswordCheck = {
  id: 'length' | 'email' | 'variety' | 'common';
  label: string;
  ok: boolean;
};

/** Évalue un mot de passe règle par règle (affichage des critères sous le champ). */
export function checkPassword(password: string, email = ''): PasswordCheck[] {
  const lower = password.toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();
  const localPart = normalizedEmail.split('@')[0] ?? '';
  const reusesEmail =
    normalizedEmail.length > 0 &&
    (lower === normalizedEmail || (localPart.length >= 4 && lower.includes(localPart)));

  return [
    {
      id: 'length',
      label: `Entre ${PASSWORD_MIN_LENGTH} et ${PASSWORD_MAX_LENGTH} caractères`,
      ok: password.length >= PASSWORD_MIN_LENGTH && password.length <= PASSWORD_MAX_LENGTH,
    },
    {
      id: 'email',
      label: 'Ne reprend pas votre adresse email',
      ok: password.length > 0 && !reusesEmail,
    },
    { id: 'variety', label: 'N’est pas trop répétitif', ok: new Set(lower).size > 2 },
    {
      id: 'common',
      label: 'N’est pas un mot de passe courant',
      ok: password.length > 0 && !COMMON_PASSWORDS.has(lower),
    },
  ];
}
