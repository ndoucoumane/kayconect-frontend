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
  /** Espace utilisateur (tableau de bord livré au Lot 4). */
  app: '/espace',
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
} as const;

/** Ancres des sections de la page d'accueil (Lot 2). */
export const homeSections = {
  features: 'fonctionnalites',
  howItWorks: 'comment-ca-marche',
  business: 'entreprises',
  faq: 'faq',
} as const;

export const homeAnchor = (section: (typeof homeSections)[keyof typeof homeSections]) =>
  `${routes.home}#${section}`;
