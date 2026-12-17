import { Link } from 'react-router';
import { routes } from '@/constants/routes';

export function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-6 py-16">
      <p className="text-xs font-semibold tracking-[0.2em] text-neutral-500 uppercase">
        Erreur 404
      </p>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Page introuvable</h1>
      <p className="mt-3 text-neutral-600">
        La page que vous recherchez n’existe pas ou a été déplacée.
      </p>
      <Link
        to={routes.home}
        className="mt-8 font-semibold text-blue-700 underline-offset-4 hover:underline"
      >
        Retour à l’accueil
      </Link>
    </main>
  );
}
