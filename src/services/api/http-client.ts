import axios from 'axios';
import { env } from '@/config/env';
import { toApiError } from './api-error';

/**
 * Instance Axios partagée par tous les services.
 * L'authentification (Bearer + refresh) sera branchée au Lot 3 via des intercepteurs.
 */
export const httpClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: {
    Accept: 'application/json',
    'Accept-Language': 'fr',
  },
});

httpClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(toApiError(error)),
);
