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
    aliasAvailability: '/cards/alias-availability',
    detail: (cardId: string) => `/cards/${encodeURIComponent(cardId)}`,
    alias: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/alias`,
    action: (cardId: string, action: string) => `/cards/${encodeURIComponent(cardId)}/${action}`,
    analytics: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/analytics`,
  },
  qr: {
    detail: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/qr-code`,
    file: (cardId: string, format: 'png' | 'svg') =>
      `/cards/${encodeURIComponent(cardId)}/qr-code.${format}`,
  },
  design: {
    templates: '/design/templates',
    preview: '/design/preview',
    card: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/design`,
  },
  profiles: {
    list: '/profiles',
    slugAvailability: '/profiles/slug-availability',
    slug: (profileId: string) => `/profiles/${encodeURIComponent(profileId)}/slug`,
    detail: (profileId: string) => `/profiles/${encodeURIComponent(profileId)}`,
    socialLinks: (profileId: string) => `/profiles/${encodeURIComponent(profileId)}/social-links`,
    links: (profileId: string) => `/profiles/${encodeURIComponent(profileId)}/links`,
    link: (profileId: string, linkId: string) =>
      `/profiles/${encodeURIComponent(profileId)}/links/${encodeURIComponent(linkId)}`,
    photo: (profileId: string) => `/profiles/${encodeURIComponent(profileId)}/photo`,
    documents: (profileId: string) => `/profiles/${encodeURIComponent(profileId)}/documents`,
    document: (profileId: string, documentId: string) =>
      `/profiles/${encodeURIComponent(profileId)}/documents/${encodeURIComponent(documentId)}`,
  },
  public: {
    plans: '/public/plans',
    card: (publicId: string) => `/public/cards/${encodeURIComponent(publicId)}`,
    events: (publicId: string) => `/public/cards/${encodeURIComponent(publicId)}/events`,
  },
} as const;
