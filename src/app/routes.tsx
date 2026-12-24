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
  // Liens des emails du backend vers l'espace connecté (la garde d'authentification prend le relais).
  { path: backendEmailPaths.invitation, loader: forwardTo(routes.appInvitation) },
  { path: backendEmailPaths.billing, loader: () => redirect(routes.appSubscription) },
  {
    path: backendEmailPaths.organizationMembers,
    loader: ({ params }: { params: { orgId?: string } }) =>
      redirect(`${routes.appOrganization(params.orgId ?? '')}/membres`),
  },
  {
    path: backendEmailPaths.organizationBilling,
    loader: ({ params }: { params: { orgId?: string } }) =>
      redirect(`${routes.appOrganization(params.orgId ?? '')}/abonnement`),
  },
  {
    path: backendEmailPaths.cardOrder,
    loader: ({ params }: { params: { orderId?: string } }) =>
      redirect(routes.appCardOrder(params.orderId ?? '')),
  },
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
        path: 'administration',
        lazy: async () => ({
          Component: (await import('@/pages/app/admin/AdminLayout')).AdminLayout,
        }),
        children: [
          {
            index: true,
            lazy: async () => ({
              Component: (await import('@/pages/app/admin/AdminOverviewPage')).AdminOverviewPage,
            }),
          },
          {
            path: 'commandes',
            lazy: async () => ({
              Component: (await import('@/pages/app/admin/AdminOrdersPage')).AdminOrdersPage,
            }),
          },
          {
            path: 'commandes/:orderId',
            lazy: async () => ({
              Component: (await import('@/pages/app/admin/AdminOrderPage')).AdminOrderPage,
            }),
          },
          {
            path: 'supports',
            lazy: async () => ({
              Component: (await import('@/pages/app/admin/AdminCatalogPage')).AdminCatalogPage,
            }),
          },
          {
            path: 'paiements',
            lazy: async () => ({
              Component: (await import('@/pages/app/admin/AdminPaymentsPage')).AdminPaymentsPage,
            }),
          },
          {
            path: 'abonnements',
            lazy: async () => ({
              Component: (await import('@/pages/app/admin/AdminSubscriptionsPage'))
                .AdminSubscriptionsPage,
            }),
          },
          {
            path: 'utilisateurs',
            lazy: async () => ({
              Component: (await import('@/pages/app/admin/AdminUsersPage')).AdminUsersPage,
            }),
          },
          {
            path: 'cartes',
            lazy: async () => ({
              Component: (await import('@/pages/app/admin/AdminCardsPage')).AdminCardsPage,
            }),
          },
          {
            path: 'organisations',
            lazy: async () => ({
              Component: (await import('@/pages/app/admin/AdminOrganizationsPage'))
                .AdminOrganizationsPage,
            }),
          },
          {
            path: 'activite',
            lazy: async () => ({
              Component: (await import('@/pages/app/admin/AdminActivityPage')).AdminActivityPage,
            }),
          },
        ],
      },
      {
        path: 'entreprise',
        lazy: async () => ({
          Component: (await import('@/pages/app/organizations/OrganizationsPage'))
            .OrganizationsPage,
        }),
      },
      {
        path: 'entreprise/:orgId',
        lazy: async () => ({
          Component: (await import('@/pages/app/organizations/OrganizationLayout'))
            .OrganizationLayout,
        }),
        children: [
          {
            index: true,
            lazy: async () => ({
              Component: (await import('@/pages/app/organizations/OrganizationOverviewPage'))
                .OrganizationOverviewPage,
            }),
          },
          {
            path: 'membres',
            lazy: async () => ({
              Component: (await import('@/pages/app/organizations/OrganizationMembersPage'))
                .OrganizationMembersPage,
            }),
          },
          {
            path: 'services',
            lazy: async () => ({
              Component: (await import('@/pages/app/organizations/OrganizationUnitsPage'))
                .OrganizationUnitsPage,
            }),
          },
          {
            path: 'cartes',
            lazy: async () => ({
              Component: (await import('@/pages/app/organizations/OrganizationCardsPage'))
                .OrganizationCardsPage,
            }),
          },
          {
            path: 'contacts',
            lazy: async () => ({
              Component: (await import('@/pages/app/organizations/OrganizationContactsPage'))
                .OrganizationContactsPage,
            }),
          },
          {
            path: 'design',
            lazy: async () => ({
              Component: (await import('@/pages/app/organizations/OrganizationDesignPage'))
                .OrganizationDesignPage,
            }),
          },
          {
            path: 'abonnement',
            lazy: async () => ({
              Component: (await import('@/pages/app/organizations/OrganizationSubscriptionPage'))
                .OrganizationSubscriptionPage,
            }),
          },
          {
            path: 'parametres',
            lazy: async () => ({
              Component: (await import('@/pages/app/organizations/OrganizationSettingsPage'))
                .OrganizationSettingsPage,
            }),
          },
        ],
      },
      {
        path: 'invitations',
        lazy: async () => ({
          Component: (await import('@/pages/app/organizations/InvitationPage')).InvitationPage,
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
            path: routes.business,
            lazy: async () => ({
              Component: (await import('@/pages/public/BusinessPage')).BusinessPage,
            }),
          },
          {
            path: routes.help,
            lazy: async () => ({ Component: (await import('@/pages/public/HelpPage')).HelpPage }),
          },
          {
            path: routes.contact,
            lazy: async () => ({
              Component: (await import('@/pages/public/ContactPage')).ContactPage,
            }),
          },
          ...(
            [
              [routes.terms, 'termsOfService'],
              [routes.privacy, 'privacyPolicy'],
              [routes.legalNotice, 'legalNotice'],
            ] as const
          ).map(([path, key]) => ({
            path,
            lazy: async () => {
              const [{ LegalPage }, content] = await Promise.all([
                import('@/pages/public/LegalPage'),
                import('@/features/legal/content'),
              ]);
              return { element: <LegalPage document={content[key]} /> };
            },
          })),
          {
            path: routes.pricing,
            lazy: async () => ({
              Component: (await import('@/pages/public/PricingPage')).PricingPage,
            }),
          },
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
