/**
 * Chemins de l'application. Les pages correspondantes sont livrées lot par lot :
 * tant qu'une page n'existe pas, sa route affiche la page 404.
 */
export const routes = {
  home: '/',
  pricing: '/tarifs',
  business: '/entreprises',
  login: '/connexion',
  register: '/inscription',
  forgotPassword: '/mot-de-passe-oublie',
  resetPassword: '/reinitialiser-mot-de-passe',
  verifyEmail: '/verifier-email',
  /** Espace utilisateur. */
  app: '/espace',
  appCards: '/espace/cartes',
  appNewCard: '/espace/cartes/nouvelle',
  appContacts: '/espace/contacts',
  appStatistics: '/espace/statistiques',
  appSettings: '/espace/parametres',
  appSubscription: '/espace/abonnement',
  appOrganizations: '/espace/entreprise',
  appOrganization: (orgId: string) => `/espace/entreprise/${orgId}`,
  appInvitation: '/espace/invitations',
  appPhysicalCards: '/espace/cartes-physiques',
  appOrderCards: '/espace/cartes-physiques/commander',
  appCardOrder: (orderId: string) => `/espace/cartes-physiques/commandes/${orderId}`,
  /** Administration de la plateforme (SUPER_ADMIN). */
  admin: '/espace/administration',
  adminOrder: (orderId: string) => `/espace/administration/commandes/${orderId}`,
  /** Page publique d'une carte : cible de la redirection du backend (/p/{publicId} → /cards/{publicId}). */
  publicCardPattern: '/cards/:publicId',
  publicCardUnavailable: '/cards/unavailable',
  help: '/aide',
  contact: '/contact',
  terms: '/conditions-generales',
  privacy: '/confidentialite',
  legalNotice: '/mentions-legales',
  /** Vitrine du Design System — disponible en développement uniquement. */
  designSystem: '/design-system',
} as const;

/**
 * Chemins utilisés par les liens des emails du backend (AccountLinks) : redirigés vers les routes françaises.
 */
export const backendEmailPaths = {
  login: '/login',
  verifyEmail: '/verify-email',
  resetPassword: '/reset-password',
  invitation: '/invitations/accept',
  billing: '/billing',
  organizationMembers: '/organizations/:orgId/members',
  organizationBilling: '/organizations/:orgId/billing',
  cardOrder: '/card-orders/:orderId',
} as const;

/** Chemins paramétrés. */
export const paths = {
  editCard: (cardId: string) => `/espace/cartes/${encodeURIComponent(cardId)}/modifier`,
  cardDesign: (cardId: string) => `/espace/cartes/${encodeURIComponent(cardId)}/design`,
  cardQrCode: (cardId: string) => `/espace/cartes/${encodeURIComponent(cardId)}/qr-code`,
  publicCard: (publicId: string) => `/cards/${encodeURIComponent(publicId)}`,
};

/** Ancres des sections de la page d'accueil (Lot 2). */
export const homeSections = {
  features: 'fonctionnalites',
  howItWorks: 'comment-ca-marche',
  business: 'entreprises',
  faq: 'faq',
} as const;

export const homeAnchor = (section: (typeof homeSections)[keyof typeof homeSections]) =>
  `${routes.home}#${section}`;
