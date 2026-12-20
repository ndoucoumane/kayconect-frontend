import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { RootErrorBoundary } from './RootErrorBoundary';

function renderFailingRoute(error: Error) {
  const router = createMemoryRouter([
    {
      path: '/',
      errorElement: <RootErrorBoundary />,
      lazy: () => Promise.reject(error),
    },
  ]);
  render(<RouterProvider router={router} />);
}

describe('RootErrorBoundary', () => {
  const reload = vi.fn();

  beforeEach(() => {
    reload.mockClear();
    window.sessionStorage.clear();
    vi.spyOn(window, 'location', 'get').mockReturnValue({ ...window.location, reload });
  });

  afterEach(() => vi.restoreAllMocks());

  it('recharge une fois quand une page de l’ancienne version a disparu après un déploiement', async () => {
    renderFailingRoute(
      new TypeError('Failed to fetch dynamically imported module: /assets/ContactsPage-3f2a.js'),
    );
    expect(
      await screen.findByRole('heading', { name: /Une nouvelle version de KayConnect/ }),
    ).toBeInTheDocument();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('affiche un message générique pour une autre erreur, sans recharger', async () => {
    renderFailingRoute(new Error('Erreur inattendue'));
    expect(
      await screen.findByRole('heading', { name: 'Un problème est survenu' }),
    ).toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();
  });
});
