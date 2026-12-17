import type { RouteObject } from 'react-router';
import { routes } from '@/constants/routes';
import { RootErrorBoundary } from '@/pages/system/RootErrorBoundary';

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
        path: '*',
        lazy: async () => ({
          Component: (await import('@/pages/system/NotFoundPage')).NotFoundPage,
        }),
      },
    ],
  },
];
