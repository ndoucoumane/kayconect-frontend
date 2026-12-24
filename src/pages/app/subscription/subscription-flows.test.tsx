import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { authService } from '@/features/auth/api';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { tokenStore } from '@/services/api/token-store';
import { renderRoute } from '@/test/render';

beforeAll(async () => {
  await import('@/layouts/app/AppLayout');
  await import('@/pages/app/subscription/SubscriptionPage');
}, 30_000);

const signIn = async () => tokenStore.save(await authService.login(DEMO_ACCOUNT), true);
// Intl fr-FR sépare les milliers par une espace fine insécable.
const text = (element: HTMLElement) => element.textContent?.replace(/\s/g, ' ') ?? '';

describe('Abonnement', () => {
  it('démarre l’essai Pro une seule fois et applique ses limites', async () => {
    await signIn();
    renderRoute('/espace/abonnement');
    const current = await screen.findByRole('region', { name: 'Votre offre actuelle' });
    expect(within(current).getByText('Offre gratuite, sans limite de durée.')).toBeInTheDocument();
    expect(within(current).getByRole('meter', { name: 'Cartes numériques' })).toHaveAttribute(
      'aria-valuemax',
      '1',
    );

    const pro = screen.getByRole('article', { name: 'Pro' });
    await userEvent.click(within(pro).getByRole('button', { name: /Essayer 14 jours/ }));
    expect(await screen.findByText(/Votre essai Pro de 14 jours a commencé/)).toBeInTheDocument();
    await waitFor(() => expect(within(current).getByText('Essai gratuit')).toBeInTheDocument());
    expect(within(current).getByRole('meter', { name: 'Cartes numériques' })).toHaveAttribute(
      'aria-valuemax',
      '5',
    );
    // L'essai n'est proposé qu'une fois.
    expect(
      within(screen.getByRole('article', { name: 'Pro' })).queryByRole('button', {
        name: /Essayer/,
      }),
    ).not.toBeInTheDocument();
  });

  it('commande Pro, affiche la référence et les consignes, puis annule la commande', async () => {
    await signIn();
    // Lien ancien « mensuel » : les offres personnelles ne se commandent qu'à l'année.
    renderRoute('/espace/abonnement?offre=PRO&periode=mensuel');
    const pro = await screen.findByRole('article', { name: 'Pro' });
    expect(text(pro)).toContain('14 900 F CFA / an');
    expect(text(pro)).toContain('Soit 1 240 F CFA par mois');
    expect(within(pro).getByText('Carte de visite NFC incluse')).toBeInTheDocument();
    expect(screen.queryByText('Mensuel')).not.toBeInTheDocument();

    await userEvent.click(within(pro).getByRole('button', { name: 'Commander Pro' }));
    const dialog = await screen.findByRole('dialog', { name: /Commander Pro \(annuel\)/ });
    expect(text(dialog)).toContain('14 900 F CFA');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Passer la commande' }));

    const pending = await screen.findByRole('region', { name: 'Commande en attente de règlement' });
    const reference = within(pending).getByText(/^KC-[A-Z0-9]{8}$/).textContent ?? '';
    expect(text(pending)).toContain('14 900 F CFA');
    expect(text(pending)).toContain(`en indiquant la référence ${reference}`);

    const history = screen.getByRole('table', { name: 'Historique des commandes' });
    expect(await within(history).findByText('En attente de règlement')).toBeInTheDocument();

    await userEvent.click(within(pending).getByRole('button', { name: 'Annuler la commande' }));
    const confirm = await screen.findByRole('dialog', { name: 'Annuler cette commande ?' });
    await userEvent.click(within(confirm).getByRole('button', { name: 'Annuler la commande' }));
    expect(await screen.findByText('Commande annulée.')).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.queryByRole('region', { name: 'Commande en attente de règlement' }),
      ).not.toBeInTheDocument(),
    );
    expect(await within(history).findByText('Annulée')).toBeInTheDocument();
  });
});
