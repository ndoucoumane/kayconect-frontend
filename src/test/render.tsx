import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';

/** Rend un élément à l'intérieur d'un routeur mémoire (pour les composants contenant des liens). */
export function renderWithRouter(element: ReactElement, initialPath = '/') {
  const router = createMemoryRouter([{ path: '*', element }], { initialEntries: [initialPath] });
  return render(<RouterProvider router={router} />);
}
