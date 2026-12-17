/** Charge le service d'authentification à la demande (axios et la couche API hors du bundle initial). */
export const loadAuthService = () => import('./index').then((module) => module.authService);
