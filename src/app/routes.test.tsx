import { screen } from '@testing-library/react';
import { renderRoute } from '@/test/render';

function renderAt(path: string) {
  renderRoute(path);
}

// Précompile la page (chargée à la demande) : le test mesure l'affichage, pas la compilation à la volée.
beforeAll(async () => {
  await import('@/pages/public/HomePage');
}, 30_000);

describe('routes', () => {
  it('affiche la page d’accueil sur /', async () => {
    renderAt('/');
    expect(
      await screen.findByRole('heading', { level: 1, name: /Une nouvelle façon de connecter/ }),
    ).toBeInTheDocument();
  });

  it('signale clairement une page prévue mais pas encore disponible', async () => {
    renderAt('/entreprises');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'KayConect Business' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Bientôt disponible')).toBeInTheDocument();
  });

  it('affiche la page 404 pour une route inconnue', async () => {
    renderAt('/route-inexistante');
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Retour à l’accueil' })).toHaveAttribute('href', '/');
  });
});
