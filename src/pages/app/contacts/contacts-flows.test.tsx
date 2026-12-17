import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { authService } from '@/features/auth/api';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { tokenStore } from '@/services/api/token-store';
import { renderRoute } from '@/test/render';

beforeAll(async () => {
  await import('@/layouts/app/AppLayout');
  await import('@/pages/app/contacts/ContactsPage');
  await import('@/pages/app/contacts/ContactDetailPage');
  await import('@/pages/app/statistics/StatisticsPage');
  await import('@/pages/public-card/PublicCardPage');
}, 30_000);

const signIn = async () => tokenStore.save(await authService.login(DEMO_ACCOUNT), true);

describe('Contacts', () => {
  it('recherche dans les contacts et garde la recherche dans l’adresse', async () => {
    await signIn();
    const { router } = renderRoute('/espace/contacts');
    expect(await screen.findByText('12 contacts')).toBeInTheDocument();
    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Rechercher un contact' }),
      'teranga',
    );
    await waitFor(() => expect(router.state.location.search).toBe('?q=teranga'));
    expect(await screen.findByText('1 contact correspondant aux filtres')).toBeInTheDocument();
    expect(screen.getAllByText('Moussa Sow').length).toBeGreaterThan(0);

    await userEvent.clear(screen.getByRole('searchbox', { name: 'Rechercher un contact' }));
    await userEvent.type(screen.getByRole('searchbox', { name: 'Rechercher un contact' }), 'zzz');
    expect(await screen.findByText('Aucun contact ne correspond')).toBeInTheDocument();
  });

  it('ajoute un contact puis gère sa fiche', async () => {
    await signIn();
    const { router } = renderRoute('/espace/contacts');
    await userEvent.click(await screen.findByRole('button', { name: 'Ajouter un contact' }));
    const dialog = screen.getByRole('dialog', { name: 'Ajouter un contact' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ajouter le contact' }));
    expect(
      await within(dialog).findByText('Indiquez au moins un nom ou une entreprise.'),
    ).toBeInTheDocument();

    await userEvent.type(within(dialog).getByLabelText(/^Prénom/), 'Rokhaya');
    await userEvent.type(within(dialog).getByLabelText(/^Nom/), 'Faye');
    await userEvent.type(within(dialog).getByLabelText(/^Téléphone/), '+221 77 444 55 66');
    await userEvent.type(
      within(dialog).getByRole('combobox', { name: /Tags/ }),
      'Forum 2027{Enter}',
    );
    await userEvent.click(
      within(dialog).getByRole('checkbox', { name: /a accepté que j’enregistre/ }),
    );
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ajouter le contact' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Rokhaya Faye' }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toMatch(/^\/espace\/contacts\/[\w-]+$/);
    expect(screen.getByText('Forum 2027')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Nouvelle note'), 'Intéressée par une carte NFC.');
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter la note' }));
    expect(await screen.findByText('Intéressée par une carte NFC.')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Nouveau rappel'), 'Envoyer le devis');
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter' }));
    const reminder = (await screen.findByText('Envoyer le devis')).closest('li')!;
    await userEvent.click(within(reminder).getByRole('button', { name: 'Fait' }));
    expect(await within(reminder).findByText(/Fait le/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Effacer définitivement' }));
    const confirm = screen.getByRole('dialog', { name: 'Effacer Rokhaya Faye ?' });
    await userEvent.click(within(confirm).getByRole('button', { name: 'Effacer définitivement' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/espace/contacts'));
    expect(await screen.findByText('12 contacts')).toBeInTheDocument();
  });
});

describe('Formulaire « Laisser mes coordonnées »', () => {
  it('exige le consentement puis transmet le contact au titulaire', async () => {
    renderRoute('/cards/k7Qm2xPa');
    await userEvent.click(await screen.findByRole('button', { name: 'Laisser mes coordonnées' }));
    const dialog = screen.getByRole('dialog', { name: 'Laisser mes coordonnées' });
    await userEvent.type(within(dialog).getByLabelText(/^Prénom/), 'Babacar');
    await userEvent.type(within(dialog).getByLabelText(/^Nom/), 'Ndour');
    await userEvent.type(within(dialog).getByLabelText(/^Email/), 'b.ndour@exemple.sn');
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Transmettre mes coordonnées' }),
    );
    expect(
      await within(dialog).findByText(
        'Votre accord est nécessaire pour transmettre vos coordonnées.',
      ),
    ).toBeInTheDocument();

    await userEvent.click(
      within(dialog).getByRole('checkbox', { name: /soient transmises à Awa Diop/ }),
    );
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Transmettre mes coordonnées' }),
    );
    expect(
      await screen.findByText('Merci ! Vos coordonnées ont bien été transmises.'),
    ).toBeInTheDocument();

    await signIn();
    const { contactsService } = await import('@/features/contacts/api');
    const latest = (await contactsService.list()).content[0]!;
    expect(latest).toMatchObject({ firstName: 'Babacar', source: 'CARD_FORM' });
    expect(latest.consent).toMatchObject({ given: true, origin: 'FORM' });
  });
});

describe('Statistiques', () => {
  it('présente les indicateurs, la période dans l’adresse et le tableau des données', async () => {
    await signIn();
    const { router } = renderRoute('/espace/statistiques');
    for (const label of [
      'Visites',
      'Scans et accès par lien',
      'Clics sur vos coordonnées',
      'Téléchargements vCard',
    ]) {
      expect(await screen.findByText(label, { selector: 'p' })).toBeInTheDocument();
    }
    expect(
      screen.getByRole('table', { name: 'Visites et scans par jour' }).querySelectorAll('tbody tr'),
    ).toHaveLength(30);
    expect(screen.getByRole('region', { name: 'Comparaison des cartes' })).toBeInTheDocument();

    await userEvent.click(screen.getByText('7 jours'));
    await waitFor(() => expect(router.state.location.search).toBe('?periode=7'));
    await waitFor(() =>
      expect(
        screen
          .getByRole('table', { name: 'Visites et scans par jour' })
          .querySelectorAll('tbody tr'),
      ).toHaveLength(7),
    );

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Carte analysée' }),
      'demo-card-main',
    );
    await waitFor(() =>
      expect(
        screen.queryByRole('region', { name: 'Comparaison des cartes' }),
      ).not.toBeInTheDocument(),
    );
  });
});
