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
    expect(within(preview()).getByRole('region', { name: 'Description' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('switch', { name: 'Description' }));
    expect(
      within(preview()).queryByRole('region', { name: 'Description' }),
    ).not.toBeInTheDocument();
    expect(saveButton()).toBeEnabled();
  });

  it('laisse essayer un modèle premium sans permettre de l’enregistrer', async () => {
    renderRoute('/espace/cartes/demo-card-main/design');
    await userEvent.click(await screen.findByRole('radio', { name: /Nuit/ }));
    expect(screen.getByText('Modèle premium')).toBeInTheDocument();
    expect(saveButton()).toBeDisabled();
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
