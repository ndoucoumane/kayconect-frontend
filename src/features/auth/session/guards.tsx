import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { Spinner } from '@/components/ui/Spinner';
import { routes } from '@/constants/routes';
import { useAuth } from './use-auth';

function SessionLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spinner label="Vérification de votre session…" />
    </div>
  );
}

/** Réserve une page aux utilisateurs connectés ; sinon redirige vers la connexion puis revient. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <SessionLoading />;
  if (status === 'anonymous') {
    const redirect = `${location.pathname}${location.search}`;
    return <Navigate to={`${routes.login}?redirection=${encodeURIComponent(redirect)}`} replace />;
  }
  return children;
}

/** Pages d'authentification : un utilisateur déjà connecté est renvoyé vers son espace. */
export function RedirectIfAuthenticated({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'loading') return <SessionLoading />;
  if (status === 'authenticated') return <Navigate to={routes.app} replace />;
  return children;
}
