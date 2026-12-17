import { env } from '@/config/env';
import { authApi } from './auth-api';
import { authMock } from './auth-mock';
import type { AuthService } from './auth-service';

/** Service d'authentification actif, selon VITE_DATA_SOURCE. */
export const authService: AuthService = env.dataSource === 'api' ? authApi : authMock;

export const isDemoMode = env.dataSource === 'mock';
