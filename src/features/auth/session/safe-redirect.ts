import { routes } from '@/constants/routes';

/** N'accepte qu'un chemin interne comme destination après connexion (évite les redirections ouvertes). */
export function safeRedirect(target: string | null): string {
  if (!target || !target.startsWith('/') || target.startsWith('//')) return routes.app;
  return target;
}
