/**
 * Comptes de DÉMONSTRATION utilisés lorsque VITE_DATA_SOURCE=mock.
 * Ce ne sont pas des données de production.
 */
export const DEMO_ACCOUNT = {
  email: 'demo@kayconnect.sn',
  password: 'Teranga-Connexion-26',
  firstName: 'Awa',
  lastName: 'Diop',
  phone: '+221771234567',
} as const;

/** Jeton accepté par les pages de vérification et de réinitialisation en mode démonstration. */
export const DEMO_EMAIL_TOKEN = 'demo';
