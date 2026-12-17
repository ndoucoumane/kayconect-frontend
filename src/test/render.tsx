import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { AppProviders } from '@/app/providers';
import { appRoutes } from '@/app/routes';

/** Rend un élément isolé dans un routeur mémoire, avec les providers de l'application. */
export function renderWithRouter(element: ReactElement, initialPath = '/') {
  const router = createMemoryRouter([{ path: '*', element }], { initialEntries: [initialPath] });
  return render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
}

/** Rend l'application complète à une adresse donnée ; renvoie le routeur pour inspecter l'URL. */
export function renderRoute(path: string) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] });
  const result = render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return { ...result, router };
}
