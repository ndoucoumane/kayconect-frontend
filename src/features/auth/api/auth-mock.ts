import { DEMO_ACCOUNT, DEMO_EMAIL_TOKEN } from '@/mocks/demo-accounts';
import { checkPassword } from '@/lib/password-policy';
import { ApiError } from '@/services/api/api-error';
import { tokenStore } from '@/services/api/token-store';
import type { Account, AccountSession, AuthTokens } from '@/types/auth';
import type { AuthService } from './auth-service';

/**
 * Implémentation de DÉMONSTRATION (VITE_DATA_SOURCE=mock) : aucun appel réseau, aucun email envoyé.
 * Elle reproduit les règles et les messages du backend pour rendre les écrans testables.
 */

type StoredAccount = Account & { password: string };

const STORAGE_KEY = 'kayconnect.demo.accounts';
const ACCEPTED_MESSAGE = 'Si cette adresse correspond à un compte, un email vient d’être envoyé.';
const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 450;

function seedAccount(): StoredAccount {
  const now = new Date().toISOString();
  return {
    id: 'demo-account',
    email: DEMO_ACCOUNT.email,
    password: DEMO_ACCOUNT.password,
    emailVerified: true,
    firstName: DEMO_ACCOUNT.firstName,
    lastName: DEMO_ACCOUNT.lastName,
    phone: DEMO_ACCOUNT.phone,
    locale: 'fr',
    status: 'ACTIVE',
    createdAt: now,
    updatedAt: now,
  };
}

let memoryAccounts: StoredAccount[] | null = null;

function loadAccounts(): StoredAccount[] {
  if (memoryAccounts) return memoryAccounts;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    memoryAccounts = raw ? (JSON.parse(raw) as StoredAccount[]) : [seedAccount()];
  } catch {
    memoryAccounts = [seedAccount()];
  }
  return memoryAccounts;
}

function saveAccounts(accounts: StoredAccount[]) {
  memoryAccounts = accounts;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Démonstration : la persistance est facultative.
  }
}

const delay = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS));

/** Session de démonstration : comme le backend, son identifiant survit à la rotation du refresh token. */
type DemoSession = {
  accountId: string;
  id: string;
  userAgent?: string | undefined;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
};

/** Sessions de démonstration (refresh token → session), conservées pour survivre au rechargement. */
const SESSIONS_KEY = 'kayconnect.demo.sessions';
const sessions = {
  read(): Record<string, DemoSession> {
    try {
      const raw = JSON.parse(window.localStorage.getItem(SESSIONS_KEY) ?? '{}') as Record<
        string,
        DemoSession | string
      >;
      // Ancien format (refresh token → identifiant du compte) : converti à la lecture.
      return Object.fromEntries(
        Object.entries(raw).map(([token, value]) => [
          token,
          typeof value === 'string' ? newSession(value) : value,
        ]),
      );
    } catch {
      return {};
    }
  },
  write(value: Record<string, DemoSession>) {
    try {
      window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(value));
    } catch {
      // Démonstration : la persistance est facultative.
    }
  },
  get(token: string) {
    return this.read()[token];
  },
  set(token: string, session: DemoSession) {
    this.write({ ...this.read(), [token]: session });
  },
  delete(token: string) {
    const { [token]: _removed, ...rest } = this.read();
    this.write(rest);
  },
  clear() {
    try {
      window.localStorage.removeItem(SESSIONS_KEY);
    } catch {
      // ignoré
    }
  },
};

const SESSION_DAYS_MS = 30 * 24 * 3600 * 1000;

function newSession(accountId: string): DemoSession {
  const now = new Date();
  return {
    accountId,
    id: crypto.randomUUID(),
    userAgent: typeof navigator === 'undefined' ? undefined : navigator.userAgent,
    createdAt: now.toISOString(),
    lastUsedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + SESSION_DAYS_MS).toISOString(),
  };
}

function issueTokens(session: DemoSession): AuthTokens {
  const refreshToken = `demo-refresh-${crypto.randomUUID()}`;
  sessions.set(refreshToken, session);
  return {
    accessToken: `demo-access-${session.accountId}-${crypto.randomUUID()}`,
    tokenType: 'Bearer',
    expiresIn: 900,
    refreshToken,
    refreshTokenExpiresAt: session.expiresAt,
  };
}

function findByEmail(email: string) {
  return loadAccounts().find((account) => account.email === email.trim().toLowerCase());
}

function toAccount({ password: _password, ...account }: StoredAccount): Account {
  // Le compte de démonstration administre la plateforme de démonstration (back office).
  return { ...account, platformRole: account.id === 'demo-account' ? 'SUPER_ADMIN' : 'NONE' };
}

export const authMock: AuthService = {
  async register(input) {
    await delay();
    const failed = checkPassword(input.password, input.email).find((check) => !check.ok);
    if (failed) {
      throw new ApiError('Ce mot de passe ne respecte pas la politique de sécurité.', {
        status: 422,
        code: 'WEAK_PASSWORD',
      });
    }
    // Comme le backend : réponse identique si l'adresse existe déjà (anti-énumération).
    if (!findByEmail(input.email)) {
      const now = new Date().toISOString();
      saveAccounts([
        ...loadAccounts(),
        {
          id: crypto.randomUUID(),
          email: input.email.trim().toLowerCase(),
          password: input.password,
          emailVerified: false,
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone,
          locale: input.locale,
          status: 'PENDING_VERIFICATION',
          createdAt: now,
          updatedAt: now,
        },
      ]);
    }
    return {
      message:
        'Inscription prise en compte. Consultez votre boîte mail pour confirmer votre adresse.',
    };
  },

  async login({ email, password }) {
    await delay();
    const account = findByEmail(email);
    if (!account || account.password !== password) {
      throw new ApiError('Email ou mot de passe incorrect.', {
        status: 401,
        code: 'INVALID_CREDENTIALS',
      });
    }
    return issueTokens(newSession(account.id));
  },

  async refresh(refreshToken) {
    await delay();
    const session = sessions.get(refreshToken);
    if (!session) {
      throw new ApiError('Votre session a expiré. Veuillez vous reconnecter.', { status: 401 });
    }
    sessions.delete(refreshToken);
    return issueTokens({ ...session, lastUsedAt: new Date().toISOString() });
  },

  async logout(refreshToken) {
    await delay();
    sessions.delete(refreshToken);
  },

  async verifyEmail(token) {
    await delay();
    if (token !== DEMO_EMAIL_TOKEN) {
      throw new ApiError('Ce lien de vérification est invalide ou a expiré.', {
        status: 422,
        code: 'INVALID_TOKEN',
      });
    }
  },

  async resendVerification() {
    await delay();
    return { message: ACCEPTED_MESSAGE };
  },

  async forgotPassword() {
    await delay();
    return { message: ACCEPTED_MESSAGE };
  },

  async resetPassword({ token }) {
    await delay();
    if (token !== DEMO_EMAIL_TOKEN) {
      throw new ApiError('Ce lien de réinitialisation est invalide ou a expiré.', {
        status: 422,
        code: 'INVALID_TOKEN',
      });
    }
  },

  async getCurrentAccount() {
    await delay();
    return toAccount(requireCurrentAccount());
  },

  async updateAccount(input) {
    await delay();
    const account = requireCurrentAccount();
    Object.assign(account, {
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
      locale: input.locale,
      updatedAt: new Date().toISOString(),
    });
    saveAccounts(loadAccounts());
    return toAccount(account);
  },

  async changePassword(currentPassword, newPassword) {
    await delay();
    const account = requireCurrentAccount();
    if (account.password !== currentPassword) {
      throw new ApiError('Le mot de passe actuel est incorrect.', {
        status: 422,
        code: 'INVALID_CURRENT_PASSWORD',
      });
    }
    if (newPassword === currentPassword) {
      throw new ApiError('Le nouveau mot de passe doit être différent de l’actuel.', {
        status: 422,
        code: 'PASSWORD_UNCHANGED',
      });
    }
    if (checkPassword(newPassword, account.email).some((check) => !check.ok)) {
      throw new ApiError('Ce mot de passe ne respecte pas la politique de sécurité.', {
        status: 422,
        code: 'WEAK_PASSWORD',
      });
    }
    account.password = newPassword;
    account.updatedAt = new Date().toISOString();
    saveAccounts(loadAccounts());
    // Comme le backend : les autres sessions sont déconnectées.
    const current = tokenStore.getRefreshToken();
    for (const [token, session] of Object.entries(sessions.read())) {
      if (session.accountId === account.id && token !== current) sessions.delete(token);
    }
  },

  async listSessions() {
    await delay();
    const account = requireCurrentAccount();
    const current = tokenStore.getRefreshToken();
    return Object.entries(sessions.read())
      .filter(([, session]) => session.accountId === account.id)
      .map(([token, session]): AccountSession => ({
        id: session.id,
        userAgent: session.userAgent,
        createdAt: session.createdAt,
        lastUsedAt: session.lastUsedAt,
        expiresAt: session.expiresAt,
        current: token === current,
      }))
      .sort((a, b) => (b.lastUsedAt ?? '').localeCompare(a.lastUsedAt ?? ''));
  },

  async revokeSession(sessionId) {
    await delay();
    const account = requireCurrentAccount();
    const entry = Object.entries(sessions.read()).find(
      ([, session]) => session.accountId === account.id && session.id === sessionId,
    );
    if (!entry) throw new ApiError('Session introuvable.', { status: 404, code: 'NOT_FOUND' });
    sessions.delete(entry[0]);
  },
};

function requireCurrentAccount(): StoredAccount {
  const token = tokenStore.getAccessToken() ?? '';
  const account = loadAccounts().find((item) => token.startsWith(`demo-access-${item.id}-`));
  if (!account)
    throw new ApiError('Votre session a expiré. Veuillez vous reconnecter.', { status: 401 });
  return account;
}

/** Compte de démonstration (sans mot de passe), pour les membres d'une organisation. */
export function demoAccountById(accountId: string): Account | null {
  const account = loadAccounts().find((item) => item.id === accountId);
  return account ? toAccount(account) : null;
}

/** Identifiant du compte de démonstration connecté (null si aucun). */
export function currentDemoAccountId(): string | null {
  const token = tokenStore.getAccessToken() ?? '';
  return loadAccounts().find((item) => token.startsWith(`demo-access-${item.id}-`))?.id ?? null;
}

/** Réinitialise l'état de démonstration (tests). */
export function resetAuthMock() {
  memoryAccounts = null;
  sessions.clear();
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignoré
  }
}
