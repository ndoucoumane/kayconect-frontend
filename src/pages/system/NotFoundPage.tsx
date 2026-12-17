import { ButtonLink } from '@/components/ui/Button';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { routes } from '@/constants/routes';

export function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-4 py-16 sm:px-6">
      <Eyebrow>Erreur 404</Eyebrow>
      <Heading as="h1" size="xl" className="mt-4">
        Page introuvable
      </Heading>
      <p className="mt-4 text-body-lg text-fg-muted">
        La page que vous recherchez n’existe pas ou a été déplacée.
      </p>
      <ButtonLink to={routes.home} className="mt-10 w-fit">
        Retour à l’accueil
      </ButtonLink>
    </main>
  );
}
