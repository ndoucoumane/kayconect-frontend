import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { appRoutes } from './routes';

function renderAt(path: string) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
}

describe('routes', () => {
  it('affiche la page d’initialisation sur /', async () => {
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'KayConect' })).toBeInTheDocument();
  });

  it('affiche la page 404 pour une route inconnue', async () => {
    renderAt('/route-inexistante');
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Retour à l’accueil' })).toHaveAttribute('href', '/');
  });
});
