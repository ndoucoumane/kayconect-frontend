import { useEffect } from 'react';
import { isRouteErrorResponse, useRouteError } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { isChunkLoadError, reloadOnce } from '@/lib/chunk-reload';

/** Filet de sécurité global : affiche un message lisible au lieu d'un écran blanc. */
export function RootErrorBoundary() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : null;
  // Page d'une version précédente, retirée par un déploiement : un rechargement suffit.
  const outdated = isChunkLoadError(error);

  useEffect(() => {
    if (outdated) reloadOnce();
  }, [outdated]);

  return (
    <main
      role="alert"
      className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-4 py-16 sm:px-6"
    >
      <Eyebrow>{outdated ? 'Mise à jour' : status ? `Erreur ${status}` : 'Erreur'}</Eyebrow>
      <Heading as="h1" size="xl" className="mt-4">
        {outdated
          ? `Une nouvelle version de ${brand.name} est disponible`
          : 'Un problème est survenu'}
      </Heading>
      <p className="mt-4 text-body-lg text-fg-muted">
        {outdated
          ? 'Rechargez la page pour l’utiliser. Vos données enregistrées ne sont pas perdues.'
          : 'Rechargez la page. Si le problème persiste, réessayez dans quelques instants.'}
      </p>
      <Button onClick={() => window.location.reload()} className="mt-10 w-fit">
        Recharger la page
      </Button>
    </main>
  );
}
