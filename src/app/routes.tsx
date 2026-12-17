import type { RouteObject } from 'react-router';
import { routes } from '@/constants/routes';
import { PublicLayout } from '@/layouts/PublicLayout';
import { RootErrorBoundary } from '@/pages/system/RootErrorBoundary';

/** Vitrine du Design System : exclue du build de production. */
const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: routes.designSystem,
        lazy: async () => ({
          Component: (await import('@/pages/system/design-system/DesignSystemPage'))
            .DesignSystemPage,
        }),
      },
    ]
  : [];

/** Destinations déjà référencées par la navigation, livrées dans les lots suivants. */
const plannedPages: { path: string; title: string; description: string }[] = [
  {
    path: routes.pricing,
    title: 'Tarifs',
    description:
      'Le détail des formules KayConect, pour les professionnels comme pour les entreprises, sera bientôt publié ici.',
  },
  {
    path: routes.business,
    title: 'KayConect Business',
    description:
      'La présentation complète de l’offre dédiée aux entreprises et aux organisations arrive prochainement.',
  },
  {
    path: routes.login,
    title: 'Se connecter',
    description:
      'L’espace personnel KayConect ouvrira très prochainement. Vous pourrez y gérer vos cartes, vos contacts et vos statistiques.',
  },
  {
    path: routes.register,
    title: 'Créer ma carte',
    description:
      'La création de compte ouvrira très prochainement. Vous pourrez alors créer et partager votre première carte en quelques étapes.',
  },
  {
    path: routes.forgotPassword,
    title: 'Mot de passe oublié',
    description:
      'La récupération de mot de passe sera disponible à l’ouverture de l’espace personnel.',
  },
  {
    path: routes.resetPassword,
    title: 'Réinitialiser le mot de passe',
    description:
      'La réinitialisation de mot de passe sera disponible à l’ouverture de l’espace personnel.',
  },
  {
    path: routes.help,
    title: 'Centre d’aide',
    description:
      'Des guides pas à pas pour créer, personnaliser et partager votre carte seront publiés ici.',
  },
  {
    path: routes.contact,
    title: 'Contact',
    description:
      'Le formulaire de contact de l’équipe KayConect sera bientôt disponible sur cette page.',
  },
  {
    path: routes.terms,
    title: 'Conditions générales',
    description:
      'Les conditions générales d’utilisation du service KayConect seront publiées sur cette page.',
  },
  {
    path: routes.privacy,
    title: 'Politique de confidentialité',
    description:
      'Notre politique de confidentialité, qui décrit le traitement de vos données personnelles, sera publiée sur cette page.',
  },
  {
    path: routes.legalNotice,
    title: 'Mentions légales',
    description: 'Les mentions légales de KayConect seront publiées sur cette page.',
  },
];

/** Table des routes. Chaque page est chargée à la demande (code splitting). */
export const appRoutes: RouteObject[] = [
  {
    errorElement: <RootErrorBoundary />,
    children: [
      {
        Component: PublicLayout,
        children: [
          {
            index: true,
            lazy: async () => ({ Component: (await import('@/pages/public/HomePage')).HomePage }),
          },
          ...plannedPages.map(({ path, title, description }) => ({
            path,
            lazy: async () => {
              const { ComingSoonPage } = await import('@/pages/public/ComingSoonPage');
              return { element: <ComingSoonPage title={title} description={description} /> };
            },
          })),
          ...devRoutes,
        ],
      },
      {
        path: '*',
        lazy: async () => ({
          Component: (await import('@/pages/system/NotFoundPage')).NotFoundPage,
        }),
      },
    ],
  },
];
