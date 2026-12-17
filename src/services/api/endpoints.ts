/**
 * Registre unique des endpoints REST du backend KayConect (préfixe /api/v1 inclus dans la base URL).
 * Aucun composant ne doit construire d'URL d'API lui-même : il passe par un service qui utilise ce registre.
 * Les groupes seront complétés lot par lot, au fur et à mesure de l'intégration.
 */
export const endpoints = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    verifyEmail: '/auth/verify-email',
    resendVerification: '/auth/resend-verification',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
  },
  users: {
    me: '/users/me',
  },
  cards: {
    list: '/cards',
    detail: (cardId: string) => `/cards/${encodeURIComponent(cardId)}`,
    analytics: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/analytics`,
  },
  profiles: {
    detail: (profileId: string) => `/profiles/${encodeURIComponent(profileId)}`,
  },
  public: {
    plans: '/public/plans',
  },
} as const;
