import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { authService } from '@/features/auth/api';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { tokenStore } from '@/services/api/token-store';
import { renderRoute } from '@/test/render';

async function signIn(
  email: string = DEMO_ACCOUNT.email,
  password: string = DEMO_ACCOUNT.password,
) {
  tokenStore.save(await authService.login({ email, password }), true);
}

// Précompile les pages (chargées à la demande) : les tests mesurent l'affichage, pas la compilation.
beforeAll(async () => {
  await import('@/layouts/app/AppLayout');
  await import('@/pages/app/DashboardPage');
  await import('@/pages/app/contacts/ContactsPage');
}, 30_000);

describe('Tableau de bord', () => {
  it('présente la carte principale, les indicateurs et les actions rapides', async () => {
    await signIn();
    renderRoute('/espace');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Vue d’ensemble' }),
    ).toBeInTheDocument();
    const featured = await screen.findByRole('region', { name: 'Carte principale' });
    expect(within(featured).getByText('Active')).toBeInTheDocument();
    expect(within(featured).getByText(/\/c\/awa-diop$/)).toBeInTheDocument();

    for (const label of [
      'Visites de vos cartes',
      'Scans et accès par lien',
      'Contacts enregistrés',
      'Clics sur vos coordonnées',
    ]) {
      expect(await screen.findByText(label)).toBeInTheDocument();
    }
    expect(screen.getByText('Données de démonstration')).toBeInTheDocument();

    const actions = screen.getByRole('region', { name: 'Actions rapides' });
    expect(within(actions).getByRole('link', { name: /Modifier ma carte/ })).toHaveAttribute(
      'href',
      '/espace/cartes/demo-card-main/modifier',
    );
    expect(within(actions).getByRole('link', { name: /Voir ma carte publique/ })).toHaveAttribute(
      'target',
      '_blank',
    );

    const myCards = screen.getByRole('region', { name: 'Mes cartes' });
    expect(within(myCards).getByText('4 cartes')).toBeInTheDocument();
    for (const status of ['Brouillon', 'Suspendue', 'Archivée']) {
      expect(within(myCards).getByText(status)).toBeInTheDocument();
    }
  });

  it('invite un nouveau compte à créer sa première carte', async () => {
    await authService.register({
      email: 'fatou.ndiaye@exemple.sn',
      password: 'Baobab-Dakar-2027',
      firstName: 'Fatou',
      lastName: 'Ndiaye',
      locale: 'fr',
    });
    await signIn('fatou.ndiaye@exemple.sn', 'Baobab-Dakar-2027');
    renderRoute('/espace');

    expect(await screen.findByText('Créez votre première carte')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Créer ma carte' })).toHaveAttribute(
      'href',
      '/espace/cartes/nouvelle',
    );
    expect(screen.getByText('Confirmez votre adresse email')).toBeInTheDocument();
    const actions = screen.getByRole('region', { name: 'Actions rapides' });
    expect(within(actions).getByRole('button', { name: /Partager ma carte/ })).toBeDisabled();
  });

  it('copie le lien permanent de la carte', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await signIn();
    renderRoute('/espace');

    const featured = await screen.findByRole('region', { name: 'Carte principale' });
    await userEvent.click(within(featured).getByRole('button', { name: 'Copier' }));
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/\/c\/awa-diop$/));
    expect(await within(featured).findByText('Lien copié')).toBeInTheDocument();
  });
});

describe('Navigation de l’espace', () => {
  it('signale la page courante et ouvre les autres sections', async () => {
    await signIn();
    const { router } = renderRoute('/espace');
    const nav = await screen.findByRole('navigation', { name: 'Espace ElysCard' });
    expect(within(nav).getByRole('link', { name: 'Vue d’ensemble' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await userEvent.click(within(nav).getByRole('link', { name: 'Contacts' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Vos contacts professionnels' }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/espace/contacts');
    expect(within(nav).getByRole('link', { name: 'Contacts' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('pilote le menu du compte au clavier', async () => {
    await signIn();
    renderRoute('/espace');
    const trigger = await screen.findByRole('button', { name: 'Menu du compte' });
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');

    const menu = screen.getByRole('menu', { name: 'Menu du compte' });
    expect(within(menu).getByText(DEMO_ACCOUNT.email)).toBeInTheDocument();
    await waitFor(() => expect(within(menu).getAllByRole('menuitem')[0]).toHaveFocus());
    await userEvent.keyboard('{End}');
    expect(within(menu).getByRole('menuitem', { name: 'Se déconnecter' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
