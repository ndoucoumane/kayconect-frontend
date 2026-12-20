import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { Account, AccountSession, AuthTokens, MessageResponse } from '@/types/auth';
import type { AuthService } from './auth-service';

/** Implémentation REST : backend KayConnect (Spring Boot). */
export const authApi: AuthService = {
  async register(input) {
    const { data } = await httpClient.post<MessageResponse>(endpoints.auth.register, input, {
      skipAuth: true,
    });
    return data;
  },

  async login(input) {
    const { data } = await httpClient.post<AuthTokens>(endpoints.auth.login, input, {
      skipAuth: true,
    });
    return data;
  },

  async refresh(refreshToken) {
    const { data } = await httpClient.post<AuthTokens>(
      endpoints.auth.refresh,
      { refreshToken },
      { skipAuth: true },
    );
    return data;
  },

  async logout(refreshToken) {
    await httpClient.post(endpoints.auth.logout, { refreshToken }, { skipAuth: true });
  },

  async verifyEmail(token) {
    await httpClient.post(endpoints.auth.verifyEmail, { token }, { skipAuth: true });
  },

  async resendVerification(email) {
    const { data } = await httpClient.post<MessageResponse>(
      endpoints.auth.resendVerification,
      { email },
      { skipAuth: true },
    );
    return data;
  },

  async forgotPassword(email) {
    const { data } = await httpClient.post<MessageResponse>(
      endpoints.auth.forgotPassword,
      { email },
      { skipAuth: true },
    );
    return data;
  },

  async resetPassword({ token, newPassword }) {
    await httpClient.post(endpoints.auth.resetPassword, { token, newPassword }, { skipAuth: true });
  },

  async getCurrentAccount() {
    const { data } = await httpClient.get<Account>(endpoints.users.me);
    return data;
  },

  async updateAccount(input) {
    const { data } = await httpClient.put<Account>(endpoints.users.me, input);
    return data;
  },

  async changePassword(currentPassword, newPassword) {
    await httpClient.put(endpoints.users.password, { currentPassword, newPassword });
  },

  async listSessions() {
    const { data } = await httpClient.get<AccountSession[]>(endpoints.users.sessions);
    return data;
  },

  async revokeSession(sessionId) {
    await httpClient.delete(endpoints.users.session(sessionId));
  },
};
