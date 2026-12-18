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

  it('présente l’offre entreprise sur /entreprises', async () => {
    renderAt('/entreprises');
    expect(
      await screen.findByRole('heading', { level: 1, name: /Toute votre équipe/ }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Demander un devis' })[0]).toHaveAttribute(
      'href',
      '/contact',
    );
  });

  it('affiche la page 404 pour une route inconnue', async () => {
    renderAt('/route-inexistante');
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Retour à l’accueil' })).toHaveAttribute('href', '/');
  });
});
