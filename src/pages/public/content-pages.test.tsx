import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderRoute } from '@/test/render';

beforeAll(async () => {
  await import('@/pages/public/ContactPage');
  await import('@/pages/public/HelpPage');
  await import('@/pages/public/LegalPage');
  await import('@/features/legal/content');
}, 30_000);

describe('Pages de contenu', () => {
  it('affiche les coordonnées et prépare l’email du formulaire de contact', async () => {
    renderRoute('/contact');
    expect(await screen.findByRole('link', { name: /Téléphone/ })).toHaveAttribute(
      'href',
      'tel:+221771285612',
    );
    expect(screen.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute(
      'href',
      'https://wa.me/221771285612',
    );
    // Page seulement : le pied de page n'affiche pas l'adresse.
    expect(screen.getAllByText('Mermoz Sacré-Cœur, Dakar, Sénégal')).toHaveLength(1);

    const form = screen.getByRole('form', { name: 'Écrivez-nous' });
    await userEvent.click(within(form).getByRole('button', { name: /Préparer l’email/ }));
    expect(await within(form).findByText('Indiquez votre nom.')).toBeInTheDocument();

    const assign = vi.fn();
    vi.spyOn(window, 'location', 'get').mockReturnValue({
      ...window.location,
      set href(value: string) {
        assign(value);
      },
    } as unknown as Location);
    await userEvent.type(within(form).getByLabelText(/^Nom/), 'Fatou Sarr');
    await userEvent.type(within(form).getByLabelText(/Adresse email/), 'fatou@exemple.sn');
    await userEvent.type(within(form).getByLabelText(/Message/), 'Bonjour, je souhaite un devis.');
    await userEvent.click(within(form).getByRole('button', { name: /Préparer l’email/ }));
    expect(assign).toHaveBeenCalledWith(
      expect.stringMatching(/^mailto:morsolo777@gmail\.com\?subject=Question%20sur%20KayConnect/),
    );
    vi.restoreAllMocks();
  });

  it.each([
    ['/conditions-generales', 'Conditions générales d’utilisation et de vente'],
    ['/confidentialite', 'Politique de confidentialité'],
    ['/mentions-legales', 'Mentions légales'],
  ])('publie la page légale %s', async (path, title) => {
    renderRoute(path);
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByText(/Dernière mise à jour/)).toBeInTheDocument();
  });

  it('filtre les guides du centre d’aide', async () => {
    renderRoute('/aide');
    expect(await screen.findByRole('heading', { level: 2, name: 'Démarrer' })).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Rechercher dans l’aide'), 'qr code');
    expect(
      screen.queryByRole('heading', { level: 2, name: 'Compte et sécurité' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Partager' })).toBeInTheDocument();
  });
});
