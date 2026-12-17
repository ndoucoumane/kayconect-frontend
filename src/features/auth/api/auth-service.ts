import type {
  Account,
  AccountSession,
  AccountUpdateInput,
  AuthTokens,
  LoginInput,
  MessageResponse,
  RegisterInput,
  ResetPasswordInput,
} from '@/types/auth';

/** Contrat de la couche d'authentification, quelle que soit la source (API ou démonstration). */
export type AuthService = {
  register(input: RegisterInput): Promise<MessageResponse>;
  login(input: LoginInput): Promise<AuthTokens>;
  refresh(refreshToken: string): Promise<AuthTokens>;
  logout(refreshToken: string): Promise<void>;
  verifyEmail(token: string): Promise<void>;
  resendVerification(email: string): Promise<MessageResponse>;
  forgotPassword(email: string): Promise<MessageResponse>;
  resetPassword(input: ResetPasswordInput): Promise<void>;
  /** Compte de l'utilisateur authentifié par l'access token courant. */
  getCurrentAccount(): Promise<Account>;
  updateAccount(input: AccountUpdateInput): Promise<Account>;
  /** Les autres sessions sont déconnectées ; celle de cet appareil est conservée. */
  changePassword(currentPassword: string, newPassword: string): Promise<void>;
  listSessions(): Promise<AccountSession[]>;
  revokeSession(sessionId: string): Promise<void>;
};
