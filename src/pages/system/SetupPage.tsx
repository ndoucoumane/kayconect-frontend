import { CircleCheck } from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { TextLink } from '@/components/ui/TextLink';
import { Accent, Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { env } from '@/config/env';

/**
 * Page technique temporaire : confirme que l'environnement fonctionne.
 * Elle sera remplacée par le site vitrine au Lot 2.
 */
export function SetupPage() {
  const checks = [
    'React 19 et TypeScript strict',
    'Vite et Tailwind CSS',
    'React Router (chargement à la demande)',
    'TanStack Query et client Axios centralisé',
    `Source de données : ${env.dataSource === 'mock' ? 'démonstration (mock)' : 'API'}`,
  ];

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-4 py-16 sm:px-6">
      <Logo />
      <Eyebrow className="mt-12">Environnement initialisé</Eyebrow>
      <Heading as="h1" size="xl" className="mt-4">
        {brand.name}
      </Heading>
      <p className="mt-3 text-body-lg text-fg-muted">
        Le contact devient <Accent>connexion</Accent>.
      </p>
      <ul className="mt-10 space-y-3" aria-label="Vérifications de l'environnement">
        {checks.map((check) => (
          <li key={check} className="flex items-center gap-3 text-fg">
            <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-accent" />
            {check}
          </li>
        ))}
      </ul>
      {import.meta.env.DEV && (
        <TextLink to={routes.designSystem} arrow className="mt-10 w-fit">
          Voir le Design System
        </TextLink>
      )}
    </main>
  );
}
