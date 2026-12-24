import { screen, within } from '@testing-library/react';
import { renderRoute } from '@/test/render';

beforeAll(async () => {
  await import('@/pages/public/PricingPage');
}, 30_000);

// Intl fr-FR sépare les milliers par une espace fine insécable.
const text = (element: HTMLElement) => element.textContent?.replace(/\s/g, ' ') ?? '';

describe('Tarifs', () => {
  it('présente Basic, Pro et Elite à l’année, chacune avec sa carte NFC', async () => {
    renderRoute('/tarifs');
    expect(
      await screen.findByRole('heading', { level: 1, name: /Des offres claires/ }),
    ).toBeInTheDocument();
    const basic = await screen.findByRole('article', { name: 'Basic' });
    const pro = screen.getByRole('article', { name: 'Pro' });
    const elite = screen.getByRole('article', { name: 'Elite' });
    expect(screen.queryByRole('article', { name: 'Gratuit' })).not.toBeInTheDocument();
    expect(screen.queryByText('Mensuel')).not.toBeInTheDocument();

    // Prix du backend, présentation éditoriale.
    expect(text(basic)).toContain('9 900 F CFA/ an');
    expect(text(basic)).toContain('Soit 825 F CFA par mois');
    expect(text(pro)).toContain('14 900 F CFA/ an');
    expect(text(pro)).toContain('Soit 1 240 F CFA par mois');
    expect(text(elite)).toContain('34 900 F CFA');
    expect(text(elite)).toContain('paiement unique');
    expect(text(elite)).toContain('Valable 1 an, sans renouvellement automatique');
    expect(within(basic).getByText('Carte de visite NFC incluse')).toBeInTheDocument();
    expect(within(elite).getByText('Carte de visite NFC premium incluse')).toBeInTheDocument();
    expect(within(pro).getAllByText('Livraison 24h à Dakar')).toHaveLength(1);
    expect(within(pro).getByRole('link', { name: /Choisir Pro/ })).toHaveAttribute(
      'href',
      '/inscription',
    );

    // Les entreprises restent servies par Business et Enterprise.
    expect(screen.getByText(/gratuite jusqu’à 3 collaborateurs/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Demander un devis' })).toBeInTheDocument();
  });

  it('compare les offres et liste les autres cartes physiques', async () => {
    renderRoute('/tarifs');
    const table = await screen.findByRole('table', { name: 'Comparaison des offres ElysCard' });
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent),
    ).toEqual(['Fonctionnalité', 'Basic', 'Pro', 'Elite']);
    const included = within(table).getByRole('row', { name: /Carte de visite NFC incluse/ });
    expect(text(included)).toContain('PVCPVCPremium');
    expect(await screen.findByRole('heading', { name: 'Carte PVC NFC' })).toBeInTheDocument();
    expect(text(screen.getByText(/Livraison :/))).toContain('Dakar 1 000 F CFA');
  });
});
