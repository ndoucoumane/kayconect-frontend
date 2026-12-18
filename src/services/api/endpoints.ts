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
    password: '/users/me/password',
    sessions: '/users/me/sessions',
    session: (sessionId: string) => `/users/me/sessions/${encodeURIComponent(sessionId)}`,
  },
  cards: {
    list: '/cards',
    aliasAvailability: '/cards/alias-availability',
    detail: (cardId: string) => `/cards/${encodeURIComponent(cardId)}`,
    alias: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/alias`,
    action: (cardId: string, action: string) => `/cards/${encodeURIComponent(cardId)}/${action}`,
    analytics: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/analytics`,
  },
  contacts: {
    list: '/contacts',
    tags: '/contacts/tags',
    exportCsv: '/contacts/export.csv',
    exportVcf: '/contacts/export.vcf',
    detail: (contactId: string) => `/contacts/${encodeURIComponent(contactId)}`,
    notes: (contactId: string) => `/contacts/${encodeURIComponent(contactId)}/notes`,
    note: (contactId: string, noteId: string) =>
      `/contacts/${encodeURIComponent(contactId)}/notes/${encodeURIComponent(noteId)}`,
    interactions: (contactId: string) => `/contacts/${encodeURIComponent(contactId)}/interactions`,
    reminders: (contactId: string) => `/contacts/${encodeURIComponent(contactId)}/reminders`,
    reminder: (reminderId: string) => `/contacts/reminders/${encodeURIComponent(reminderId)}`,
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
  cardOrders: {
    list: '/card-orders',
    detail: (orderId: string) => `/card-orders/${encodeURIComponent(orderId)}`,
    cancel: (orderId: string) => `/card-orders/${encodeURIComponent(orderId)}/cancel`,
  },
  physicalCards: '/physical-cards',
  nfc: {
    sessions: '/nfc/sessions',
    confirm: (sessionId: string) => `/nfc/sessions/${encodeURIComponent(sessionId)}/confirm`,
    chips: '/nfc/chips',
    deactivate: (chipId: string) => `/nfc/chips/${encodeURIComponent(chipId)}/deactivate`,
  },
  subscription: {
    me: '/subscriptions/me',
    checkout: '/subscriptions/me/checkout',
    trial: '/subscriptions/me/trial',
    payments: '/subscriptions/me/payments',
    cancelPayment: (paymentId: string) =>
      `/subscriptions/me/payments/${encodeURIComponent(paymentId)}/cancel`,
    cancel: '/subscriptions/me/cancel',
    resume: '/subscriptions/me/resume',
  },
  invoices: {
    list: '/invoices',
    pdf: (invoiceId: string) => `/invoices/${encodeURIComponent(invoiceId)}/pdf`,
  },
  public: {
    plans: '/public/plans',
    cardProducts: '/public/card-products',
    deliveryZones: '/public/delivery-zones',
    card: (publicId: string) => `/public/cards/${encodeURIComponent(publicId)}`,
    events: (publicId: string) => `/public/cards/${encodeURIComponent(publicId)}/events`,
    contactRequest: (publicId: string) =>
      `/public/cards/${encodeURIComponent(publicId)}/contact-requests`,
  },
} as const;
