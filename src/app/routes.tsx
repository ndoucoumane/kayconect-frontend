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

/** Table des routes. Chaque page est chargée à la demande (code splitting). */
export const appRoutes: RouteObject[] = [
  {
    errorElement: <RootErrorBoundary />,
    children: [
      {
        path: routes.home,
        lazy: async () => ({ Component: (await import('@/pages/system/SetupPage')).SetupPage }),
      },
      {
        Component: PublicLayout,
        children: devRoutes,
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
