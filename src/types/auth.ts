/** Statut d'un compte utilisateur (backend : identity.UserStatus). */
export type AccountStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';

/** Compte de l'utilisateur connecté (GET /users/me). */
export type Account = {
  id: string;
  email: string;
  emailVerified: boolean;
  firstName: string;
  lastName: string;
  phone?: string | undefined;
  locale?: string | undefined;
  status: AccountStatus;
  /** SUPER_ADMIN : accès à l'administration de la plateforme. */
  platformRole?: 'NONE' | 'SUPER_ADMIN' | undefined;
  createdAt: string;
  updatedAt: string;
};

/** Informations personnelles modifiables (PUT /users/me, remplacement complet ; l'email ne change pas ici). */
export type AccountUpdateInput = {
  firstName: string;
  lastName: string;
  phone?: string | undefined;
  locale: string;
};

/** Appareil connecté (GET /users/me/sessions), le plus récemment utilisé en premier. */
export type AccountSession = {
  id: string;
  userAgent?: string | undefined;
  ipAddress?: string | undefined;
  createdAt: string;
  lastUsedAt?: string | undefined;
  expiresAt: string;
  /** Session de cet appareil. */
  current: boolean;
};

/** Réponse des endpoints /auth/login et /auth/refresh. */
export type AuthTokens = {
  accessToken: string;
  tokenType: 'Bearer';
  /** Durée de validité de l'access token, en secondes. */
  expiresIn: number;
  refreshToken: string;
  refreshTokenExpiresAt: string;
};

export type LoginInput = { email: string; password: string };

export type RegisterInput = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string | undefined;
  locale: string;
};

export type ResetPasswordInput = { token: string; newPassword: string };

/** Message de confirmation renvoyé par les endpoints asynchrones (202). */
export type MessageResponse = { message: string };
