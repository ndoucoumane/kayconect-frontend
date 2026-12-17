/**
 * Configuration publique de l'application, validée au démarrage.
 * Les variables VITE_* sont embarquées dans le bundle : aucune ne doit contenir de secret.
 * Validation écrite à la main (sans zod) pour ne pas alourdir le chargement initial.
 */
export type AppEnv = {
  apiBaseUrl: string;
  publicAppUrl: string;
  dataSource: 'mock' | 'api';
};

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function parseEnv(raw: Record<string, unknown>): AppEnv {
  const issues: string[] = [];
  const { VITE_API_BASE_URL, VITE_PUBLIC_APP_URL, VITE_DATA_SOURCE = 'mock' } = raw;

  if (!isHttpUrl(VITE_API_BASE_URL)) issues.push('VITE_API_BASE_URL: URL http(s) attendue');
  if (!isHttpUrl(VITE_PUBLIC_APP_URL)) issues.push('VITE_PUBLIC_APP_URL: URL http(s) attendue');
  if (VITE_DATA_SOURCE !== 'mock' && VITE_DATA_SOURCE !== 'api') {
    issues.push('VITE_DATA_SOURCE: valeur attendue « mock » ou « api »');
  }
  if (issues.length > 0) {
    throw new Error(`Configuration d'environnement invalide — ${issues.join('; ')}`);
  }

  return {
    apiBaseUrl: (VITE_API_BASE_URL as string).replace(/\/+$/, ''),
    publicAppUrl: (VITE_PUBLIC_APP_URL as string).replace(/\/+$/, ''),
    dataSource: VITE_DATA_SOURCE as AppEnv['dataSource'],
  };
}

export const env = parseEnv(import.meta.env);

/**
 * Source de données connue à la compilation (Vite remplace la variable par sa valeur) : dans un build
 * « api », la branche de démonstration est éliminée et les données fictives ne sont pas publiées.
 */
export const USE_API = import.meta.env.VITE_DATA_SOURCE === 'api';
