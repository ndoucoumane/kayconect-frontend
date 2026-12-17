import { z } from 'zod';

/**
 * Configuration publique de l'application, validée au démarrage.
 * Les variables VITE_* sont embarquées dans le bundle : aucune ne doit contenir de secret.
 */
const envSchema = z.object({
  VITE_API_BASE_URL: z.url(),
  VITE_PUBLIC_APP_URL: z.url(),
  VITE_DATA_SOURCE: z.enum(['mock', 'api']).default('mock'),
});

export type AppEnv = {
  apiBaseUrl: string;
  publicAppUrl: string;
  dataSource: 'mock' | 'api';
};

export function parseEnv(raw: Record<string, unknown>): AppEnv {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Configuration d'environnement invalide — ${details}`);
  }
  const { VITE_API_BASE_URL, VITE_PUBLIC_APP_URL, VITE_DATA_SOURCE } = result.data;
  return {
    apiBaseUrl: VITE_API_BASE_URL.replace(/\/+$/, ''),
    publicAppUrl: VITE_PUBLIC_APP_URL.replace(/\/+$/, ''),
    dataSource: VITE_DATA_SOURCE,
  };
}

export const env = parseEnv(import.meta.env);
