import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderRoute } from '@/test/render';

beforeAll(async () => {
  await import('@/pages/public/PricingPage');
}, 30_000);

// Intl fr-FR sépare les milliers par une espace fine insécable.
const text = (element: HTMLElement) => element.textContent?.replace(/\s/g, ' ') ?? '';

describe('Tarifs', () => {
  it('présente les trois offres du backend, en francs CFA, au mois ou à l’année', async () => {
    renderRoute('/tarifs');
    expect(
      await screen.findByRole('heading', { level: 1, name: /Des offres claires/ }),
    ).toBeInTheDocument();
    const pro = await screen.findByRole('article', { name: 'Pro' });
    const free = screen.getByRole('article', { name: 'Gratuit' });
    const business = screen.getByRole('article', { name: 'Business' });

    // Annuel par défaut : 2 mois offerts, calculés à partir des prix.
    expect(screen.getByText('Annuel : 2 mois offerts')).toBeInTheDocument();
    expect(text(pro)).toContain('30 000 F CFA / an');
    expect(text(pro)).toContain('Soit 2 500 F CFA par mois');
    expect(text(free)).toContain('0 F CFA');
    expect(text(business)).toContain('25 000 F CFA / collaborateur / an');

    await userEvent.click(screen.getByText('Mensuel'));
    expect(text(pro)).toContain('3 000 F CFA / mois');
    expect(text(business)).toContain('2 500 F CFA / collaborateur / mois');

    // Limites déduites du backend, liens réels.
    expect(within(pro).getByText('Jusqu’à 5 cartes numériques')).toBeInTheDocument();
    expect(within(free).getByText('Statistiques des 30 derniers jours')).toBeInTheDocument();
    expect(within(pro).getByRole('link', { name: /Commencer gratuitement/ })).toHaveAttribute(
      'href',
      '/inscription',
    );
    expect(within(business).getByRole('link', { name: /Parler à notre équipe/ })).toHaveAttribute(
      'href',
      '/contact',
    );
    expect(within(business).getByText(/gratuite jusqu’à 3 collaborateurs/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Demander un devis' })).toBeInTheDocument();
  });

  it('compare les offres et liste les cartes physiques avec leur disponibilité', async () => {
    renderRoute('/tarifs');
    const table = await screen.findByRole('table', { name: 'Comparaison des offres KayConnect' });
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent),
    ).toEqual(['Fonctionnalité', 'Gratuit', 'Pro', 'Business']);
    expect(await screen.findByRole('heading', { name: 'Carte PVC NFC' })).toBeInTheDocument();
    expect(screen.getAllByText('Bientôt disponible').length).toBeGreaterThan(0);
    expect(text(screen.getByText(/Livraison :/))).toContain('Dakar 1 000 F CFA');
  });
});
