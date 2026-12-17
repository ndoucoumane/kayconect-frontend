import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { authService } from '@/features/auth/api';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { tokenStore } from '@/services/api/token-store';
import { renderRoute } from '@/test/render';

beforeAll(async () => {
  await import('@/layouts/app/AppLayout');
  await import('@/pages/app/settings/SettingsPage');
}, 30_000);

const signIn = async () => tokenStore.save(await authService.login(DEMO_ACCOUNT), true);

describe('Paramètres', () => {
  it('modifie les informations personnelles et met à jour l’espace', async () => {
    await signIn();
    renderRoute('/espace/parametres');
    const section = await screen.findByRole('region', { name: 'Informations personnelles' });
    expect(within(section).getByText(DEMO_ACCOUNT.email)).toBeInTheDocument();
    expect(within(section).getByText('Confirmée')).toBeInTheDocument();

    const firstName = within(section).getByLabelText(/Prénom/);
    await userEvent.clear(firstName);
    await userEvent.type(firstName, 'Aminata');
    await userEvent.clear(within(section).getByLabelText(/Téléphone/));
    await userEvent.type(within(section).getByLabelText(/Téléphone/), '77 12');
    await userEvent.click(within(section).getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() =>
      expect(within(section).getByLabelText(/Téléphone/)).toHaveAttribute('aria-invalid', 'true'),
    );
    expect(
      within(section).getByText(/Saisissez le numéro au format international/),
    ).toBeInTheDocument();

    await userEvent.clear(within(section).getByLabelText(/Téléphone/));
    await userEvent.type(within(section).getByLabelText(/Téléphone/), '+221 78 000 11 22');
    await userEvent.click(within(section).getByRole('button', { name: 'Enregistrer' }));
    expect(
      await within(section).findByText('Vos informations ont été enregistrées.'),
    ).toBeInTheDocument();
    expect(await authService.getCurrentAccount()).toMatchObject({
      firstName: 'Aminata',
      phone: '+221780001122',
    });
    // Le nom affiché dans la barre de l'espace est rechargé.
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Menu du compte' })).toHaveTextContent('Aminata'),
    );
  });

  it('change le mot de passe et déconnecte les autres appareils', async () => {
    await authService.login(DEMO_ACCOUNT); // autre appareil
    await signIn();
    renderRoute('/espace/parametres');
    const devices = await screen.findByRole('list', { name: 'Appareils connectés' });
    await waitFor(() => expect(within(devices).getAllByRole('listitem')).toHaveLength(2));
    expect(within(devices).getAllByText('Cet appareil')).toHaveLength(1);

    const section = screen.getByRole('region', { name: 'Mot de passe' });
    const submit = within(section).getByRole('button', { name: 'Changer le mot de passe' });
    await userEvent.type(within(section).getByLabelText('Mot de passe actuel'), 'mauvais-secret');
    await userEvent.type(
      within(section).getByLabelText('Nouveau mot de passe'),
      'Baobab-Lumineux-2027',
    );
    await userEvent.type(
      within(section).getByLabelText('Confirmer le nouveau mot de passe'),
      'Baobab-Lumineux-2027',
    );
    await userEvent.click(submit);
    expect(
      await within(section).findByText('Le mot de passe actuel est incorrect.'),
    ).toBeInTheDocument();

    await userEvent.clear(within(section).getByLabelText('Mot de passe actuel'));
    await userEvent.type(
      within(section).getByLabelText('Mot de passe actuel'),
      DEMO_ACCOUNT.password,
    );
    await userEvent.click(submit);
    expect(
      await within(section).findByText(/Votre mot de passe a été modifié/),
    ).toBeInTheDocument();
    await waitFor(() => expect(within(devices).getAllByRole('listitem')).toHaveLength(1));
    await expect(
      authService.login({ email: DEMO_ACCOUNT.email, password: 'Baobab-Lumineux-2027' }),
    ).resolves.toHaveProperty('accessToken');
  });

  it('déconnecte un autre appareil', async () => {
    await authService.login(DEMO_ACCOUNT); // autre appareil
    await signIn();
    renderRoute('/espace/parametres');
    const devices = await screen.findByRole('list', { name: 'Appareils connectés' });
    await waitFor(() => expect(within(devices).getAllByRole('listitem')).toHaveLength(2));
    // Pas de bouton pour l'appareil courant : seule l'autre session est déconnectable.
    const buttons = within(devices).getAllByRole('button', { name: /^Déconnecter/ });
    expect(buttons).toHaveLength(1);
    await userEvent.click(buttons[0]!);
    await waitFor(() => expect(within(devices).getAllByRole('listitem')).toHaveLength(1));
    expect(within(devices).getByText('Cet appareil')).toBeInTheDocument();
  });
});
