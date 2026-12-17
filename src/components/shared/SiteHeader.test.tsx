import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithRouter } from '@/test/render';
import { SiteHeader } from './SiteHeader';

describe('SiteHeader', () => {
  it('propose la connexion et la création de carte', async () => {
    renderWithRouter(<SiteHeader />);
    expect(await screen.findAllByRole('link', { name: 'Créer ma carte' })).not.toHaveLength(0);
    expect(screen.getAllByRole('link', { name: 'Se connecter' })[0]).toHaveAttribute(
      'href',
      '/connexion',
    );
  });

  it('ouvre et ferme le menu mobile', async () => {
    renderWithRouter(<SiteHeader />);
    const trigger = await screen.findByRole('button', { name: 'Ouvrir le menu' });
    await userEvent.click(trigger);

    const menu = screen.getByRole('dialog', { name: 'Menu' });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(within(menu).getByRole('link', { name: 'Tarifs' })).toHaveAttribute('href', '/tarifs');

    await userEvent.click(within(menu).getByRole('button', { name: 'Fermer le menu' }));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument();
  });
});
