import { DEMO_ACCOUNT, DEMO_EMAIL_TOKEN } from '@/mocks/demo-accounts';
import { checkPassword } from '@/lib/password-policy';
import { ApiError } from '@/services/api/api-error';
import { tokenStore } from '@/services/api/token-store';
import type { Account, AuthTokens } from '@/types/auth';
import type { AuthService } from './auth-service';

/**
 * Implémentation de DÉMONSTRATION (VITE_DATA_SOURCE=mock) : aucun appel réseau, aucun email envoyé.
 * Elle reproduit les règles et les messages du backend pour rendre les écrans testables.
 */

type StoredAccount = Account & { password: string };

const STORAGE_KEY = 'kayconect.demo.accounts';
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

/** Sessions de démonstration (refresh token → compte), conservées pour survivre au rechargement. */
const SESSIONS_KEY = 'kayconect.demo.sessions';
const sessions = {
  read(): Record<string, string> {
    try {
      return JSON.parse(window.localStorage.getItem(SESSIONS_KEY) ?? '{}') as Record<
        string,
        string
      >;
    } catch {
      return {};
    }
  },
  write(value: Record<string, string>) {
    try {
      window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(value));
    } catch {
      // Démonstration : la persistance est facultative.
    }
  },
  get(token: string) {
    return this.read()[token];
  },
  set(token: string, accountId: string) {
    this.write({ ...this.read(), [token]: accountId });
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

function issueTokens(accountId: string): AuthTokens {
  const refreshToken = `demo-refresh-${crypto.randomUUID()}`;
  sessions.set(refreshToken, accountId);
  return {
    accessToken: `demo-access-${accountId}-${crypto.randomUUID()}`,
    tokenType: 'Bearer',
    expiresIn: 900,
    refreshToken,
    refreshTokenExpiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
  };
}

function findByEmail(email: string) {
  return loadAccounts().find((account) => account.email === email.trim().toLowerCase());
}

function toAccount({ password: _password, ...account }: StoredAccount): Account {
  return account;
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
    return issueTokens(account.id);
  },

  async refresh(refreshToken) {
    await delay();
    const accountId = sessions.get(refreshToken);
    if (!accountId) {
      throw new ApiError('Votre session a expiré. Veuillez vous reconnecter.', { status: 401 });
    }
    sessions.delete(refreshToken);
    return issueTokens(accountId);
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
    const token = tokenStore.getAccessToken() ?? '';
    const account = loadAccounts().find((item) => token.startsWith(`demo-access-${item.id}-`));
    if (!account)
      throw new ApiError('Votre session a expiré. Veuillez vous reconnecter.', { status: 401 });
    return toAccount(account);
  },
};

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
