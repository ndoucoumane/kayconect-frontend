import { CheckCircle2 } from 'lucide-react';
import { brand } from '@/constants/brand';
import { env } from '@/config/env';

/**
 * Page technique temporaire du Lot 0 : confirme que la chaîne Vite + React + Tailwind + Router fonctionne.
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
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-6 py-16">
      <p className="text-xs font-semibold tracking-[0.2em] text-neutral-500 uppercase">
        Lot 0 — Initialisation
      </p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">{brand.name}</h1>
      <p className="mt-3 text-lg text-neutral-600">{brand.tagline}</p>
      <ul className="mt-10 space-y-3" aria-label="Vérifications de l'environnement">
        {checks.map((check) => (
          <li key={check} className="flex items-center gap-3 text-neutral-700">
            <CheckCircle2 aria-hidden="true" className="size-5 shrink-0 text-blue-700" />
            {check}
          </li>
        ))}
      </ul>
    </main>
  );
}
