import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { env } from '@/config/env';
import { toApiError } from './api-error';
import { getAuthHandlers } from './auth-handlers';
import { tokenStore } from './token-store';

/** Instance Axios partagée par tous les services. */
export const httpClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: {
    Accept: 'application/json',
    'Accept-Language': 'fr',
  },
});

let refreshInFlight: Promise<string | null> | null = null;

/** Un seul rafraîchissement à la fois, même si plusieurs requêtes échouent simultanément. */
function refreshOnce() {
  const handlers = getAuthHandlers();
  if (!handlers) return Promise.resolve(null);
  refreshInFlight ??= handlers.refresh().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean; skipAuth?: boolean };

declare module 'axios' {
  interface AxiosRequestConfig {
    /** N'ajoute pas l'en-tête Authorization et ne tente pas de rafraîchissement (endpoints /auth). */
    skipAuth?: boolean;
  }
}

httpClient.interceptors.request.use((config) => {
  const token = tokenStore.getAccessToken();
  if (token && !config.skipAuth) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    const axiosError = error as AxiosError;
    const config = axiosError.config as RetriableConfig | undefined;

    if (axiosError.response?.status === 401 && config && !config.skipAuth && !config._retried) {
      config._retried = true;
      const newToken = await refreshOnce();
      if (newToken) {
        config.headers.set('Authorization', `Bearer ${newToken}`);
        return httpClient(config);
      }
      getAuthHandlers()?.onSessionExpired();
    }
    return Promise.reject(toApiError(error));
  },
);
