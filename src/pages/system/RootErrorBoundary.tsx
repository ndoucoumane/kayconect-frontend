import { isRouteErrorResponse, useRouteError } from 'react-router';

/** Filet de sécurité global : affiche un message lisible au lieu d'un écran blanc. */
export function RootErrorBoundary() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : null;

  return (
    <main
      role="alert"
      className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-6 py-16"
    >
      <p className="text-xs font-semibold tracking-[0.2em] text-neutral-500 uppercase">
        {status ? `Erreur ${status}` : 'Erreur'}
      </p>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">Un problème est survenu</h1>
      <p className="mt-3 text-neutral-600">
        Rechargez la page. Si le problème persiste, réessayez dans quelques instants.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-8 w-fit rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white"
      >
        Recharger la page
      </button>
    </main>
  );
}
