import { isRouteErrorResponse, useRouteError } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Eyebrow, Heading } from '@/components/ui/Typography';

/** Filet de sécurité global : affiche un message lisible au lieu d'un écran blanc. */
export function RootErrorBoundary() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : null;

  return (
    <main
      role="alert"
      className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-4 py-16 sm:px-6"
    >
      <Eyebrow>{status ? `Erreur ${status}` : 'Erreur'}</Eyebrow>
      <Heading as="h1" size="xl" className="mt-4">
        Un problème est survenu
      </Heading>
      <p className="mt-4 text-body-lg text-fg-muted">
        Rechargez la page. Si le problème persiste, réessayez dans quelques instants.
      </p>
      <Button onClick={() => window.location.reload()} className="mt-10 w-fit">
        Recharger la page
      </Button>
    </main>
  );
}
