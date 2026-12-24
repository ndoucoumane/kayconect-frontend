import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { authService } from '@/features/auth/api';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { tokenStore } from '@/services/api/token-store';
import { renderRoute } from '@/test/render';

beforeEach(async () => {
  tokenStore.save(await authService.login(DEMO_ACCOUNT), true);
});

const preview = () => screen.getAllByRole('region', { name: /Aperçu du design/ })[0]!;
const saveButton = () => screen.getByRole('button', { name: 'Enregistrer le design' });

// Précompile les pages (chargées à la demande) : les tests mesurent l'affichage, pas la compilation.
beforeAll(async () => {
  await import('@/layouts/app/AppLayout');
  await import('@/pages/app/cards/DesignStudioPage');
  await import('@/pages/app/cards/CardEditorPage');
}, 30_000);

describe('Design Studio', () => {
  it('met à jour l’aperçu en direct et masque une section', async () => {
    renderRoute('/espace/cartes/demo-card-main/design');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Carte principale' }),
    ).toBeInTheDocument();
    expect(saveButton()).toBeDisabled();
    expect(within(preview()).getByRole('group', { name: 'Description' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('switch', { name: 'Description' }));
    expect(within(preview()).queryByRole('group', { name: 'Description' })).not.toBeInTheDocument();
    expect(saveButton()).toBeEnabled();
  });

  it('propose de passer à l’offre Pro pour un modèle premium et conserve le design', async () => {
    const { unmount } = renderRoute('/espace/cartes/demo-card-main/design');
    await userEvent.click(await screen.findByRole('radio', { name: /Nuit/ }));
    expect(screen.getByText('Modèle premium')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Enregistrer le design' })).not.toBeInTheDocument();
    const [upgrade] = screen.getAllByRole('link', { name: 'Passer à l’offre Pro' });
    expect(upgrade).toHaveAttribute('href', '/espace/abonnement?offre=PRO');
    await userEvent.click(upgrade!);
    // Pas de confirmation « Quitter sans enregistrer » : le studio laisse place à la page Abonnement.
    await waitFor(() =>
      expect(screen.queryByRole('radio', { name: /Nuit/ })).not.toBeInTheDocument(),
    );
    unmount();

    renderRoute('/espace/cartes/demo-card-main/design');
    expect(await screen.findByText(/Votre design en cours a été restauré/)).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Nuit/ })).toBeChecked();
    window.sessionStorage.clear();
  });

  it('bloque un design illisible', async () => {
    renderRoute('/espace/cartes/demo-card-main/design');
    const text = await screen.findByRole('textbox', { name: 'Texte' });
    fireEvent.change(text, { target: { value: '#F5F7FA' } });
    expect(await screen.findByText('Lisibilité insuffisante')).toBeInTheDocument();
    expect(saveButton()).toBeDisabled();
  });

  it('enregistre le design puis revient au modèle par défaut', async () => {
    const { unmount } = renderRoute('/espace/cartes/demo-card-main/design');
    await userEvent.click(await screen.findByText('Bannière'));
    await userEvent.click(saveButton());
    expect(await screen.findByText(/Design enregistré : votre carte publique/)).toBeInTheDocument();
    unmount();

    renderRoute('/espace/cartes/demo-card-main/design');
    expect(await screen.findByRole('radio', { name: 'Bannière' })).toBeChecked();
    expect(screen.getByText('Personnalisé')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Revenir au modèle par défaut' }));
    const dialog = screen.getByRole('dialog', { name: 'Revenir au modèle par défaut ?' });
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Revenir au modèle par défaut' }),
    );
    expect(
      await screen.findByText('La carte utilise de nouveau le modèle par défaut.'),
    ).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Classique' })).toBeChecked());
  });

  it('propose le Design Studio depuis l’éditeur de carte', async () => {
    renderRoute('/espace/cartes/demo-card-main/modifier');
    expect(await screen.findByRole('link', { name: 'Design Studio' })).toHaveAttribute(
      'href',
      '/espace/cartes/demo-card-main/design',
    );
  });
});
