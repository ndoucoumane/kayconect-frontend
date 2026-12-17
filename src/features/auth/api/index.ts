import { USE_API } from '@/config/env';
import { authApi } from './auth-api';
import { authMock } from './auth-mock';
import type { AuthService } from './auth-service';

/** Service d'authentification actif, selon VITE_DATA_SOURCE. */
export const authService: AuthService = USE_API ? authApi : authMock;

export const isDemoMode = !USE_API;
