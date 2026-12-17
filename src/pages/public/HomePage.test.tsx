import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderRoute } from '@/test/render';
import { faq } from '@/features/marketing/content';

async function renderHome() {
  renderRoute('/');
  await screen.findByRole('heading', { level: 1 });
}

// Précompile la page (chargée à la demande) : le test mesure l'affichage, pas la compilation à la volée.
beforeAll(async () => {
  await import('@/pages/public/HomePage');
}, 30_000);

describe('HomePage', () => {
  it('présente toutes les sections du site vitrine', async () => {
    await renderHome();
    for (const title of [
      /Les cartes traditionnelles ont leurs limites/,
      /De votre profil à votre prochaine connexion/,
      /Une carte, plusieurs possibilités/,
      /Une identité professionnelle qui vous accompagne partout/,
      /Toute votre équipe/,
      /Une carte qui évolue avec vous/,
      /Tout ce que vous devez savoir avant de commencer/,
      /Votre prochain contact mérite mieux/,
    ]) {
      expect(screen.getByRole('heading', { level: 2, name: title })).toBeInTheDocument();
    }
  });

  it('affiche les dix questions de la FAQ, et leurs réponses à l’ouverture', async () => {
    await renderHome();
    expect(faq).toHaveLength(10);
    const first = faq[0]!;
    const trigger = screen.getByRole('button', { name: first.title });
    for (const item of faq) {
      expect(screen.getByRole('button', { name: item.title })).toBeInTheDocument();
    }
    await userEvent.click(trigger);
    expect(screen.getByRole('region', { name: first.title })).toHaveTextContent(
      first.content.slice(0, 40),
    );
  });

  it('ne contient aucun lien vide et chaque ancre interne mène à une section existante', async () => {
    await renderHome();
    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(10);
    for (const link of links) {
      const href = link.getAttribute('href') ?? '';
      expect(href, link.textContent ?? '').not.toBe('');
      expect(href, link.textContent ?? '').not.toBe('#');
      const hash = href.split('#')[1];
      if (href.startsWith('/#') && hash) {
        expect(document.getElementById(hash), `section #${hash}`).not.toBeNull();
      }
    }
  });

  it('propose la création de carte depuis le hero', async () => {
    await renderHome();
    const hero = screen.getByRole('heading', { level: 1 }).closest('section')!;
    expect(within(hero).getByRole('link', { name: /Créer ma carte gratuitement/ })).toHaveAttribute(
      'href',
      '/inscription',
    );
    expect(within(hero).getByRole('link', { name: 'Découvrir comment ça marche' })).toHaveAttribute(
      'href',
      '/#comment-ca-marche',
    );
  });
});
