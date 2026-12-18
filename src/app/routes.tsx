import { redirect, type RouteObject } from 'react-router';
import { backendEmailPaths, routes } from '@/constants/routes';
import { RedirectIfAuthenticated, RequireAuth } from '@/features/auth/session/guards';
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
    path: routes.business,
    title: 'KayConect Business',
    description:
      'La présentation complète de l’offre dédiée aux entreprises et aux organisations arrive prochainement.',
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

/** Redirige un lien d'email du backend vers la route française, en conservant ?token=…. */
const forwardTo =
  (target: string) =>
  ({ request }: { request: Request }) =>
    redirect(`${target}${new URL(request.url).search}`);

/** Pages d'authentification (gabarit dédié, sans header ni footer du site). */
const authRoutes: RouteObject[] = [
  {
    path: routes.login,
    lazy: async () => {
      const { LoginPage } = await import('@/pages/auth/LoginPage');
      return {
        element: (
          <RedirectIfAuthenticated>
            <LoginPage />
          </RedirectIfAuthenticated>
        ),
      };
    },
  },
  {
    path: routes.register,
    lazy: async () => {
      const { RegisterPage } = await import('@/pages/auth/RegisterPage');
      return {
        element: (
          <RedirectIfAuthenticated>
            <RegisterPage />
          </RedirectIfAuthenticated>
        ),
      };
    },
  },
  {
    path: routes.forgotPassword,
    lazy: async () => {
      const { ForgotPasswordPage } = await import('@/pages/auth/ForgotPasswordPage');
      return {
        element: (
          <RedirectIfAuthenticated>
            <ForgotPasswordPage />
          </RedirectIfAuthenticated>
        ),
      };
    },
  },
  {
    path: routes.resetPassword,
    lazy: async () => ({
      Component: (await import('@/pages/auth/ResetPasswordPage')).ResetPasswordPage,
    }),
  },
  {
    path: routes.verifyEmail,
    lazy: async () => ({
      Component: (await import('@/pages/auth/VerifyEmailPage')).VerifyEmailPage,
    }),
  },
  { path: backendEmailPaths.login, loader: forwardTo(routes.login) },
  { path: backendEmailPaths.verifyEmail, loader: forwardTo(routes.verifyEmail) },
  { path: backendEmailPaths.resetPassword, loader: forwardTo(routes.resetPassword) },
];

/** Sections de l'espace connecté livrées dans les lots suivants. */
/** Page publique d'une carte (cible de la redirection du backend /p/{publicId}), sans gabarit du site. */
const publicCardRoutes: RouteObject[] = [
  {
    path: routes.publicCardUnavailable,
    lazy: async () => ({
      Component: (await import('@/pages/public-card/CardUnavailablePage')).CardUnavailablePage,
    }),
  },
  {
    path: routes.publicCardPattern,
    lazy: async () => ({
      Component: (await import('@/pages/public-card/PublicCardPage')).PublicCardPage,
    }),
  },
];

/** Espace connecté (réservé aux utilisateurs authentifiés). */
const appSpaceRoutes: RouteObject[] = [
  {
    path: routes.app,
    lazy: async () => {
      const { AppLayout } = await import('@/layouts/app/AppLayout');
      return {
        element: (
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        ),
      };
    },
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import('@/pages/app/DashboardPage')).DashboardPage,
        }),
      },
      {
        path: 'cartes',
        lazy: async () => ({
          Component: (await import('@/pages/app/cards/CardsListPage')).CardsListPage,
        }),
      },
      {
        path: 'cartes/nouvelle',
        lazy: async () => ({
          Component: (await import('@/pages/app/cards/CreateCardPage')).CreateCardPage,
        }),
      },
      {
        path: 'contacts',
        lazy: async () => ({
          Component: (await import('@/pages/app/contacts/ContactsPage')).ContactsPage,
        }),
      },
      {
        path: 'contacts/:contactId',
        lazy: async () => ({
          Component: (await import('@/pages/app/contacts/ContactDetailPage')).ContactDetailPage,
        }),
      },
      {
        path: 'statistiques',
        lazy: async () => ({
          Component: (await import('@/pages/app/statistics/StatisticsPage')).StatisticsPage,
        }),
      },
      {
        path: 'cartes/:cardId/qr-code',
        lazy: async () => ({
          Component: (await import('@/pages/app/cards/QrCodePage')).QrCodePage,
        }),
      },
      {
        path: 'cartes/:cardId/design',
        lazy: async () => ({
          Component: (await import('@/pages/app/cards/DesignStudioPage')).DesignStudioPage,
        }),
      },
      {
        path: 'cartes/:cardId/modifier',
        lazy: async () => ({
          Component: (await import('@/pages/app/cards/CardEditorPage')).CardEditorPage,
        }),
      },
      {
        path: 'cartes-physiques',
        lazy: async () => ({
          Component: (await import('@/pages/app/physical-cards/PhysicalCardsPage'))
            .PhysicalCardsPage,
        }),
      },
      {
        path: 'cartes-physiques/commander',
        lazy: async () => ({
          Component: (await import('@/pages/app/physical-cards/OrderCardsPage')).OrderCardsPage,
        }),
      },
      {
        path: 'cartes-physiques/commandes/:orderId',
        lazy: async () => ({
          Component: (await import('@/pages/app/physical-cards/CardOrderPage')).CardOrderPage,
        }),
      },
      {
        path: 'abonnement',
        lazy: async () => ({
          Component: (await import('@/pages/app/subscription/SubscriptionPage')).SubscriptionPage,
        }),
      },
      {
        path: 'parametres',
        lazy: async () => ({
          Component: (await import('@/pages/app/settings/SettingsPage')).SettingsPage,
        }),
      },
    ],
  },
];

/** Table des routes. Chaque page est chargée à la demande (code splitting). */
export const appRoutes: RouteObject[] = [
  {
    errorElement: <RootErrorBoundary />,
    // Affiché pendant le chargement de la première page (routes chargées à la demande).
    hydrateFallbackElement: <div className="min-h-dvh bg-white" aria-busy="true" />,
    children: [
      {
        Component: PublicLayout,
        children: [
          {
            index: true,
            lazy: async () => ({ Component: (await import('@/pages/public/HomePage')).HomePage }),
          },
          {
            path: routes.pricing,
            lazy: async () => ({
              Component: (await import('@/pages/public/PricingPage')).PricingPage,
            }),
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
      ...authRoutes,
      ...publicCardRoutes,
      ...appSpaceRoutes,
      {
        path: '*',
        lazy: async () => ({
          Component: (await import('@/pages/system/NotFoundPage')).NotFoundPage,
        }),
      },
    ],
  },
];
