import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { adminMock } from '@/features/admin/api/admin-mock';
import { authService } from '@/features/auth/api';
import { physicalCardsMock } from '@/features/physical-cards/api/physical-cards-mock';
import { subscriptionMock } from '@/features/subscription/api/subscription-mock';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { tokenStore } from '@/services/api/token-store';
import { renderRoute } from '@/test/render';

beforeAll(async () => {
  await import('@/layouts/app/AppLayout');
  await import('@/pages/app/physical-cards/PhysicalCardsPage');
  await import('@/pages/app/physical-cards/OrderCardsPage');
  await import('@/pages/app/physical-cards/CardOrderPage');
}, 30_000);

const signIn = async () => tokenStore.save(await authService.login(DEMO_ACCOUNT), true);
// Intl fr-FR sépare les milliers par une espace fine insécable.
const text = (element: HTMLElement) => element.textContent?.replace(/\s/g, ' ') ?? '';

describe('Cartes physiques', () => {
  it('commande des cartes livrées, affiche le règlement et le suivi, puis annule', async () => {
    await signIn();
    const { router } = renderRoute('/espace/cartes-physiques/commander');
    const nfc = await screen.findByRole('group', { name: 'Carte PVC NFC' });
    // Rien de choisi : la commande est refusée côté formulaire.
    await userEvent.click(screen.getByRole('button', { name: 'Commander' }));
    expect(await screen.findByText('Choisissez au moins une carte.')).toBeInTheDocument();

    await userEvent.click(within(nfc).getByRole('button', { name: /Ajouter une/ }));
    await userEvent.click(within(nfc).getByRole('button', { name: /Ajouter une/ }));
    // Tous les supports sont en stock : chacun se commande.
    expect(screen.getByRole('group', { name: 'Carte Métal NFC' })).toBeInTheDocument();
    expect(screen.queryByText('Bientôt disponible')).not.toBeInTheDocument();

    const summary = screen.getByRole('complementary', { name: 'Récapitulatif' });
    // 2 × 10 000 + livraison Dakar 1 000.
    expect(text(summary)).toContain('2 × Carte PVC NFC');
    expect(text(summary)).toContain('21 000 F CFA');

    await userEvent.click(screen.getByRole('button', { name: 'Commander' }));
    expect(await screen.findByText('Indiquez l’adresse de livraison.')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/^Adresse/), 'Sacré-Cœur 3, villa 12');
    await userEvent.click(screen.getByRole('button', { name: 'Commander' }));

    await waitFor(() =>
      expect(router.state.location.pathname).toMatch(/^\/espace\/cartes-physiques\/commandes\//),
    );
    expect(await screen.findByText(/Commande enregistrée/)).toBeInTheDocument();
    const payment = screen.getByRole('region', { name: 'Règlement attendu' });
    const reference = within(payment).getByText(/^CMD-[A-Z0-9]{8}$/).textContent ?? '';
    expect(text(payment)).toContain('21 000 F CFA');
    expect(text(payment)).toContain(`la référence ${reference}`);
    expect(
      within(screen.getByRole('region', { name: 'Suivi' })).getByText(/Commande passée/),
    ).toBeInTheDocument();

    await userEvent.click(within(payment).getByRole('button', { name: 'Annuler la commande' }));
    const confirm = await screen.findByRole('dialog', { name: 'Annuler cette commande ?' });
    await userEvent.click(within(confirm).getByRole('button', { name: 'Annuler la commande' }));
    // Statut dans l'en-tête et dernière étape du suivi.
    expect(await screen.findAllByText('Annulée')).toHaveLength(2);
    expect(screen.queryByRole('region', { name: 'Règlement attendu' })).not.toBeInTheDocument();
  });

  it('commande gratuitement la carte NFC incluse dans l’offre payée', async () => {
    await signIn();
    // Offre Pro commandée puis réglée (confirmation par l'administration) : carte PVC NFC accordée.
    const payment = await subscriptionMock.checkout('PRO', 'YEARLY');
    await adminMock.confirmPayment(payment.id, undefined);

    const { router } = renderRoute('/espace/cartes-physiques/commander');
    expect(await screen.findByText('Votre carte NFC vous attend')).toBeInTheDocument();
    expect(text(document.body)).toContain('Votre offre Pro inclut une Carte PVC NFC');
    await userEvent.click(screen.getByRole('link', { name: /Commander ma carte offerte/ }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Commander votre carte incluse' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Carte Métal NFC' })).not.toBeInTheDocument();
    const summary = screen.getByRole('complementary', { name: 'Récapitulatif' });
    expect(text(summary)).toContain('1 × Carte PVC NFC');
    expect(text(summary)).toContain('0 F CFA');

    await userEvent.type(screen.getByLabelText(/^Adresse/), 'Sacré-Cœur 3, villa 12');
    await userEvent.click(screen.getByRole('button', { name: 'Commander ma carte offerte' }));
    await waitFor(() =>
      expect(router.state.location.pathname).toMatch(/^\/espace\/cartes-physiques\/commandes\//),
    );
    expect(await screen.findByText('Offerte avec votre offre')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Règlement attendu' })).not.toBeInTheDocument();
    // Une seule carte par offre : plus rien à commander gratuitement.
    expect(await physicalCardsMock.includedCards()).toEqual([]);
  });

  it('associe une puce NFC par son UID puis la désactive', async () => {
    await signIn();
    renderRoute('/espace/cartes-physiques');
    const chips = await screen.findByRole('region', { name: 'Puces NFC' });
    expect(
      await within(chips).findByText('Aucune puce associée pour le moment.'),
    ).toBeInTheDocument();

    await userEvent.click(within(chips).getByRole('button', { name: 'Associer une puce' }));
    const dialog = await screen.findByRole('dialog', { name: 'Associer une puce NFC' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Préparer la puce' }));
    expect(await within(dialog).findByText(/\/p\/k7Qm2xPa\?src=nfc$/)).toBeInTheDocument();
    // jsdom n'a pas Web NFC : la saisie de l'UID est proposée.
    expect(
      within(dialog).getByText(/ouvrez cette page dans Chrome sur un téléphone Android/),
    ).toBeInTheDocument();

    await userEvent.type(within(dialog).getByLabelText('UID de la puce'), 'xyz');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Confirmer l’association' }));
    expect(await within(dialog).findByText(/UID attendu en hexadécimal/)).toBeInTheDocument();
    await userEvent.clear(within(dialog).getByLabelText('UID de la puce'));
    await userEvent.type(within(dialog).getByLabelText('UID de la puce'), '04a23b4c5d6e80');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Confirmer l’association' }));

    expect(await screen.findByText(/Puce associée/)).toBeInTheDocument();
    expect(await within(chips).findByText('NTAG215 · 04:A2:3B:4C:5D:6E:80')).toBeInTheDocument();
    expect(within(chips).getByText('Active')).toBeInTheDocument();

    await userEvent.click(
      within(chips).getByRole('button', { name: 'Désactiver la puce 04:A2:3B:4C:5D:6E:80' }),
    );
    const deactivate = await screen.findByRole('dialog', { name: 'Désactiver cette puce ?' });
    await userEvent.type(within(deactivate).getByLabelText(/Motif/), 'Perte');
    await userEvent.click(within(deactivate).getByRole('button', { name: 'Désactiver' }));
    expect(await within(chips).findByText('Désactivée')).toBeInTheDocument();
  });
});
