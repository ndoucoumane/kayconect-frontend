import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { isPlatformAdmin } from '@/features/admin/labels';
import { authService } from '@/features/auth/api';
import { cardsService } from '@/features/cards/api';
import { physicalCardsService } from '@/features/physical-cards/api';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { tokenStore } from '@/services/api/token-store';
import { renderRoute } from '@/test/render';
import type { Account } from '@/types/auth';

beforeAll(async () => {
  await import('@/layouts/app/AppLayout');
  await import('@/pages/app/admin/AdminLayout');
  await import('@/pages/app/admin/AdminOverviewPage');
  await import('@/pages/app/admin/AdminOrdersPage');
  await import('@/pages/app/admin/AdminOrderPage');
  await import('@/pages/app/admin/AdminStockPage');
  await import('@/pages/app/admin/AdminUsersPage');
}, 30_000);

const signIn = async () => tokenStore.save(await authService.login(DEMO_ACCOUNT), true);

async function placeOrder() {
  const card = (await cardsService.list()).content[0];
  if (!card) throw new Error('Carte de démonstration manquante');
  return physicalCardsService.placeOrder({
    items: [{ productCode: 'PVC_NFC', quantity: 2, digitalCardId: card.id }],
    fulfillment: 'DELIVERY',
    deliveryZoneCode: 'DAKAR',
    recipientName: 'Awa Diop',
    recipientPhone: '+221771234567',
    addressLine: 'Sacré-Cœur 3, villa 12',
    city: 'Dakar',
  });
}

describe('Administration', () => {
  it('n’est accessible qu’aux administrateurs de la plateforme', () => {
    const account = { platformRole: 'NONE' } as Account;
    expect(isPlatformAdmin(account)).toBe(false);
    expect(isPlatformAdmin({ ...account, platformRole: 'SUPER_ADMIN' })).toBe(true);
    expect(isPlatformAdmin(null)).toBe(false);
  });

  it('traite une commande de bout en bout : règlement, fabrication, expédition, livraison', async () => {
    await signIn();
    const order = await placeOrder();
    renderRoute('/espace/administration/commandes');

    expect(await screen.findByRole('link', { name: 'Administration' })).toBeInTheDocument();
    await userEvent.click(await screen.findByRole('link', { name: order.reference }));

    const actions = await screen.findByRole('region', { name: 'Actions' });
    await userEvent.click(within(actions).getByRole('button', { name: 'Confirmer le règlement' }));
    const confirm = await screen.findByRole('dialog', { name: 'Confirmer le règlement' });
    await userEvent.type(within(confirm).getByLabelText(/Référence du règlement/), 'WAVE-123');
    await userEvent.click(within(confirm).getByRole('button', { name: 'Confirmer le règlement' }));

    // Réglée : la facture est émise et les deux exemplaires sont créés.
    await userEvent.click(await screen.findByRole('button', { name: 'Lancer la fabrication' }));
    const production = await screen.findByRole('dialog', {
      name: 'Passer la commande en fabrication',
    });
    await userEvent.click(
      within(production).getByRole('button', { name: 'Lancer la fabrication' }),
    );

    await userEvent.click(await screen.findByRole('button', { name: 'Marquer expédiée' }));
    const shipping = await screen.findByRole('dialog', { name: 'Expédier la commande' });
    await userEvent.click(within(shipping).getByRole('button', { name: 'Marquer expédiée' }));
    expect(await within(shipping).findByText('Indiquez le transporteur.')).toBeInTheDocument();
    await userEvent.type(within(shipping).getByLabelText(/Transporteur/), 'Coursier Dakar');
    await userEvent.click(within(shipping).getByRole('button', { name: 'Marquer expédiée' }));

    await userEvent.click(await screen.findByRole('button', { name: 'Marquer livrée' }));
    const delivery = await screen.findByRole('dialog', { name: 'Commande remise au client' });
    await userEvent.click(within(delivery).getByRole('button', { name: 'Marquer livrée' }));

    await waitFor(() => expect(screen.queryByRole('region', { name: 'Actions' })).toBeNull());
    const history = screen.getByRole('region', { name: 'Historique' });
    for (const step of ['Réglée', 'En fabrication', 'Expédiée', 'Livrée']) {
      expect(within(history).getByText(step)).toBeInTheDocument();
    }
    expect(screen.getByText('Coursier Dakar')).toBeInTheDocument();
    expect(screen.getByText('WAVE-123')).toBeInTheDocument();
    const copies = screen.getByRole('region', { name: 'Exemplaires' });
    expect(within(copies).getAllByText('En cours de livraison')).toHaveLength(2);
  });

  it('ajoute du stock et refuse un stock négatif', async () => {
    await signIn();
    renderRoute('/espace/administration/stock');
    const table = await screen.findByRole('table', { name: 'Supports et stock' });
    const row = within(table).getByText('Carte Métal NFC').closest('tr') as HTMLElement;
    expect(within(row).getByText('Rupture')).toBeInTheDocument();

    await userEvent.click(within(row).getByRole('button', { name: 'Stock' }));
    let dialog = await screen.findByRole('dialog', { name: 'Stock — Carte Métal NFC' });
    await userEvent.type(within(dialog).getByLabelText(/Quantité/), '12');
    expect(within(dialog).getByText('12')).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(within(row).queryByText('Rupture')).toBeNull());
    expect(within(row).getByText('12')).toBeInTheDocument();

    await userEvent.click(within(row).getByRole('button', { name: 'Stock' }));
    dialog = await screen.findByRole('dialog', { name: 'Stock — Carte Métal NFC' });
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Correction d’inventaire' }));
    await userEvent.type(within(dialog).getByLabelText(/Quantité/), '-20');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }));
    expect(
      await within(dialog).findByText('Le stock ne peut pas devenir négatif (stock actuel : 12).'),
    ).toBeInTheDocument();
  });

  it('suspend un compte, mais jamais le sien', async () => {
    await signIn();
    renderRoute('/espace/administration/utilisateurs');
    const table = await screen.findByRole('table', { name: 'Utilisateurs' });
    const own = within(table).getByText(DEMO_ACCOUNT.email).closest('tr') as HTMLElement;
    expect(within(own).getByText('Votre compte')).toBeInTheDocument();
    expect(within(own).queryByRole('button')).toBeNull();

    const moussa = within(table)
      .getByText('moussa.fall@teranga-logistique.sn')
      .closest('tr') as HTMLElement;
    await userEvent.click(within(moussa).getByRole('button', { name: 'Suspendre' }));
    const dialog = await screen.findByRole('dialog', { name: 'Suspendre le compte' });
    await userEvent.type(within(dialog).getByLabelText(/Motif/), 'Usurpation signalée');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Suspendre' }));
    expect(await within(moussa).findByText('Suspendu')).toBeInTheDocument();
    expect(within(moussa).getByRole('button', { name: 'Réactiver' })).toBeInTheDocument();
  });
});
