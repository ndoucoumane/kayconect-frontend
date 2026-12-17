import { createContext } from 'react';
import type { Account, LoginInput } from '@/types/auth';

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

export type AuthContextValue = {
  status: AuthStatus;
  account: Account | null;
  login(input: LoginInput & { remember: boolean }): Promise<Account>;
  logout(): Promise<void>;
  /** Recharge le compte courant (après une modification de profil, par exemple). */
  refreshAccount(): Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
