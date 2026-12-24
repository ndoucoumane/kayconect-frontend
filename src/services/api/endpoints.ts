/**
 * Registre unique des endpoints REST du backend ElysCard (préfixe /api/v1 inclus dans la base URL).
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
    assigned: '/cards/assigned',
    list: '/cards',
    aliasAvailability: '/cards/alias-availability',
    detail: (cardId: string) => `/cards/${encodeURIComponent(cardId)}`,
    alias: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/alias`,
    action: (cardId: string, action: string) => `/cards/${encodeURIComponent(cardId)}/${action}`,
    analytics: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/analytics`,
    scanStats: (cardId: string) => `/cards/${encodeURIComponent(cardId)}/scan-stats`,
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
    dueReminders: '/contacts/reminders/due',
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
    activation: (profileId: string, action: 'activate' | 'deactivate') =>
      `/profiles/${encodeURIComponent(profileId)}/${action}`,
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
  organizations: {
    list: '/organizations',
    detail: (orgId: string) => `/organizations/${encodeURIComponent(orgId)}`,
    logo: (orgId: string) => `/organizations/${encodeURIComponent(orgId)}/logo`,
    members: (orgId: string) => `/organizations/${encodeURIComponent(orgId)}/members`,
    member: (orgId: string, membershipId: string) =>
      `/organizations/${encodeURIComponent(orgId)}/members/${encodeURIComponent(membershipId)}`,
    memberUnits: (orgId: string, membershipId: string) =>
      `/organizations/${encodeURIComponent(orgId)}/members/${encodeURIComponent(membershipId)}/units`,
    leave: (orgId: string) => `/organizations/${encodeURIComponent(orgId)}/members/me/leave`,
    invitations: (orgId: string) => `/organizations/${encodeURIComponent(orgId)}/invitations`,
    invitationAction: (orgId: string, invitationId: string, action: 'resend' | 'revoke') =>
      `/organizations/${encodeURIComponent(orgId)}/invitations/${encodeURIComponent(invitationId)}/${action}`,
    units: (orgId: string) => `/organizations/${encodeURIComponent(orgId)}/units`,
    unit: (orgId: string, unitId: string) =>
      `/organizations/${encodeURIComponent(orgId)}/units/${encodeURIComponent(unitId)}`,
    profiles: (orgId: string) => `/organizations/${encodeURIComponent(orgId)}/profiles`,
    cards: (orgId: string) => `/organizations/${encodeURIComponent(orgId)}/cards`,
    cardHolder: (orgId: string, cardId: string) =>
      `/organizations/${encodeURIComponent(orgId)}/cards/${encodeURIComponent(cardId)}/holder`,
    design: (orgId: string) => `/organizations/${encodeURIComponent(orgId)}/design`,
    analytics: (orgId: string) => `/organizations/${encodeURIComponent(orgId)}/analytics`,
    subscription: (orgId: string) => `/organizations/${encodeURIComponent(orgId)}/subscription`,
  },
  invitations: {
    mine: '/invitations',
    resolve: '/invitations/resolve',
    action: (invitationId: string, action: 'accept' | 'decline') =>
      `/invitations/${encodeURIComponent(invitationId)}/${action}`,
  },
  cardOrders: {
    list: '/card-orders',
    detail: (orderId: string) => `/card-orders/${encodeURIComponent(orderId)}`,
    cancel: (orderId: string) => `/card-orders/${encodeURIComponent(orderId)}/cancel`,
    includedCards: '/card-orders/included-cards',
    includedCard: (grantId: string) => `/card-orders/included-cards/${encodeURIComponent(grantId)}`,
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
  },
  invoices: {
    list: '/invoices',
    pdf: (invoiceId: string) => `/invoices/${encodeURIComponent(invoiceId)}/pdf`,
  },
  /** Administration de la plateforme (SUPER_ADMIN). */
  platform: {
    statistics: '/platform/statistics',
    users: '/platform/users',
    user: (userId: string) => `/platform/users/${encodeURIComponent(userId)}`,
    userAction: (userId: string, action: 'suspend' | 'reactivate' | 'deactivate') =>
      `/platform/users/${encodeURIComponent(userId)}/${action}`,
    userRole: (userId: string) => `/platform/users/${encodeURIComponent(userId)}/platform-role`,
    cards: '/platform/cards',
    cardAction: (cardId: string, action: 'suspend' | 'reactivate') =>
      `/platform/cards/${encodeURIComponent(cardId)}/${action}`,
    organizations: '/platform/organizations',
    organizationAction: (orgId: string, action: 'suspend' | 'reactivate') =>
      `/platform/organizations/${encodeURIComponent(orgId)}/${action}`,
    subscriptions: '/platform/subscriptions',
    plans: '/platform/plans',
    payments: '/platform/payments',
    paymentAction: (paymentId: string, action: 'confirm' | 'refund' | 'cancel') =>
      `/platform/payments/${encodeURIComponent(paymentId)}/${action}`,
    cardOrders: '/platform/card-orders',
    cardOrder: (orderId: string) => `/platform/card-orders/${encodeURIComponent(orderId)}`,
    cardOrderAction: (
      orderId: string,
      action: 'confirm-payment' | 'cancel' | 'refund' | 'status',
    ) => `/platform/card-orders/${encodeURIComponent(orderId)}/${action}`,
    cardProducts: '/platform/card-products',
    cardProduct: (code: string) => `/platform/card-products/${encodeURIComponent(code)}`,
    stockMovements: (code: string) =>
      `/platform/card-products/${encodeURIComponent(code)}/stock-movements`,
    deliveryZones: '/platform/delivery-zones',
    deliveryZone: (code: string) => `/platform/delivery-zones/${encodeURIComponent(code)}`,
    notifications: '/platform/notifications',
    notificationRetry: (id: string) => `/platform/notifications/${encodeURIComponent(id)}/retry`,
    auditEvents: '/platform/audit-events',
    auditVerification: '/platform/audit-events/verification',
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
