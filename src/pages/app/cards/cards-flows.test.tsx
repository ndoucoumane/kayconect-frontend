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

const cardArticle = (name: string) => screen.getByRole('article', { name });

// Précompile les pages (chargées à la demande) : les tests mesurent l'affichage, pas la compilation.
beforeAll(async () => {
  await import('@/layouts/app/AppLayout');
  await import('@/pages/app/cards/CardsListPage');
  await import('@/pages/app/cards/CreateCardPage');
  await import('@/pages/app/cards/CardEditorPage');
}, 30_000);

describe('Mes cartes', () => {
  it('liste les cartes et filtre par statut', async () => {
    await signIn();
    renderRoute('/espace/cartes');
    expect(await screen.findByRole('article', { name: 'Carte principale' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(4);

    await userEvent.click(screen.getByText('Brouillons (1)'));
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(cardArticle('Salon de l’entrepreneuriat')).toBeInTheDocument();
  });

  it('archive une carte après confirmation', async () => {
    await signIn();
    renderRoute('/espace/cartes');
    const item = await screen.findByRole('article', { name: 'Carte NFC du bureau' });
    await userEvent.click(within(item).getByRole('button', { name: /Plus d’actions/ }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Archiver' }));

    const dialog = screen.getByRole('dialog', { name: 'Archiver cette carte ?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archiver définitivement' }));

    expect(await screen.findByText('La carte est archivée.')).toBeInTheDocument();
    await waitFor(() =>
      expect(within(cardArticle('Carte NFC du bureau')).getByText('Archivée')).toBeInTheDocument(),
    );
  });

  it('publie un brouillon', async () => {
    await signIn();
    renderRoute('/espace/cartes');
    const item = await screen.findByRole('article', { name: 'Salon de l’entrepreneuriat' });
    await userEvent.click(within(item).getByRole('button', { name: /Plus d’actions/ }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Publier la carte' }));
    expect(await screen.findByText(/La carte est publiée/)).toBeInTheDocument();
    await waitFor(() =>
      expect(
        within(cardArticle('Salon de l’entrepreneuriat')).getByText('Active'),
      ).toBeInTheDocument(),
    );
  });
});

describe('Création d’une carte', () => {
  it('refuse un alias déjà pris puis crée la carte et ouvre l’éditeur', async () => {
    await signIn();
    const { router } = renderRoute('/espace/cartes/nouvelle');
    await userEvent.type(await screen.findByLabelText(/Nom de la carte/), 'Forum PME 2027');
    const alias = screen.getByLabelText(/Alias de la carte/);
    await userEvent.type(alias, 'awa-diop');
    expect(await screen.findByText('Cet alias est déjà utilisé.')).toBeInTheDocument();

    await userEvent.clear(alias);
    await userEvent.type(alias, 'awa-forum-pme');
    expect(await screen.findByText(/Disponible/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Créer la carte' }));

    expect(await screen.findByText(/Carte créée en brouillon/)).toBeInTheDocument();
    expect(router.state.location.pathname).toMatch(/^\/espace\/cartes\/[\w-]+\/modifier$/);
    expect(screen.getByRole('heading', { level: 1, name: 'Forum PME 2027' })).toBeInTheDocument();
  });

  it('crée la première carte d’un nouveau compte avec un nouveau profil', async () => {
    await authService.register({
      email: 'moussa.sow@exemple.sn',
      password: 'Baobab-Dakar-2027',
      firstName: 'Moussa',
      lastName: 'Sow',
      locale: 'fr',
    });
    await signIn('moussa.sow@exemple.sn', 'Baobab-Dakar-2027');
    renderRoute('/espace/cartes/nouvelle');

    expect(await screen.findByLabelText(/Prénom/)).toHaveValue('Moussa');
    expect(screen.getByLabelText(/Nom de la carte/)).toHaveValue('Carte principale');
    await userEvent.click(screen.getByRole('button', { name: 'Utiliser « moussa-sow »' }));
    await screen.findByText(/Disponible/);
    await userEvent.click(screen.getByRole('button', { name: 'Créer la carte' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Carte principale' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Principale')).toBeInTheDocument();
  });
});

describe('Éditeur de carte', () => {
  it('met à jour l’aperçu en direct, masque une coordonnée et enregistre', async () => {
    await signIn();
    renderRoute('/espace/cartes/demo-card-main/modifier');
    const jobTitle = await screen.findByLabelText(/Fonction/);
    const preview = screen.getAllByRole('region', { name: /Aperçu de la carte/ })[0]!;
    expect(within(preview).getByText('+221 77 123 45 67')).toBeInTheDocument();
    // Les rubriques de l'aperçu ne doublent pas les repères du formulaire (axe : landmark-unique).
    expect(screen.getAllByRole('region', { name: 'Coordonnées' })).toHaveLength(1);
    expect(within(preview).getByRole('group', { name: 'Coordonnées' })).toBeInTheDocument();

    await userEvent.clear(jobTitle);
    await userEvent.type(jobTitle, 'Directrice du développement');
    expect(within(preview).getByText('Directrice du développement')).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('switch', { name: 'Afficher le téléphone sur la carte publique' }),
    );
    expect(within(preview).queryByText('+221 77 123 45 67')).not.toBeInTheDocument();
    expect(screen.getByText('Modifications non enregistrées.')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(
      await screen.findByText(/Modifications enregistrées : votre carte publique est à jour/),
    ).toBeInTheDocument();
    expect(screen.getByText('Toutes les modifications sont enregistrées.')).toBeInTheDocument();
  });

  it('affiche les erreurs de validation sous les champs', async () => {
    await signIn();
    renderRoute('/espace/cartes/demo-card-main/modifier');
    const linkedin = await screen.findByRole('textbox', { name: /^LinkedIn/ });
    await userEvent.clear(linkedin);
    await userEvent.type(linkedin, 'https://facebook.com/awa');
    await userEvent.clear(screen.getByLabelText(/^Prénom/));
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    expect(await screen.findByText('Ce lien doit pointer vers linkedin.com.')).toBeInTheDocument();
    expect(screen.getByText('Saisissez votre prénom.')).toBeInTheDocument();
  });

  it('demande confirmation avant de quitter avec des modifications non enregistrées', async () => {
    await signIn();
    const { router } = renderRoute('/espace/cartes/demo-card-main/modifier');
    await userEvent.type(await screen.findByLabelText(/Ville/), ' Plateau');
    await userEvent.click(screen.getAllByRole('link', { name: 'Mes cartes' })[0]!);

    const dialog = await screen.findByRole('dialog', { name: 'Quitter sans enregistrer ?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Rester sur la page' }));
    expect(router.state.location.pathname).toBe('/espace/cartes/demo-card-main/modifier');
  });

  it('modifie l’identifiant public du profil après vérification', async () => {
    await signIn();
    renderRoute('/espace/cartes/demo-card-main/modifier');
    const slug = await screen.findByLabelText(/Identifiant public du profil/);
    expect(slug).toHaveValue('awa-diop');
    expect(screen.getByText(/awa-diop\.vcf/)).toBeInTheDocument();

    await userEvent.clear(slug);
    await userEvent.type(slug, 'admin');
    expect(await screen.findByText('Cet identifiant est réservé.')).toBeInTheDocument();

    await userEvent.clear(slug);
    await userEvent.type(slug, 'awa-diop-conseil');
    expect(
      await screen.findByText(/Disponible : votre fiche contact s’appellera awa-diop-conseil\.vcf/),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText(/Modifications enregistrées/)).toBeInTheDocument();
    expect(await screen.findByText(/awa-diop-conseil\.vcf/)).toBeInTheDocument();
    expect(slug).toHaveValue('awa-diop-conseil');
  });

  it('ajoute un lien de portfolio sans soumettre le formulaire de la carte', async () => {
    await signIn();
    renderRoute('/espace/cartes/demo-card-main/modifier');
    await userEvent.click(await screen.findByRole('button', { name: 'Ajouter un lien' }));
    const dialog = screen.getByRole('dialog', { name: 'Ajouter un lien' });
    // Un formulaire imbriqué dans un autre est invalide et propage l'envoi au parent.
    expect(document.querySelectorAll('form form')).toHaveLength(0);

    await userEvent.click(within(dialog).getByText('Réalisation (portfolio)'));
    await userEvent.type(within(dialog).getByLabelText(/Titre/), 'Siège de Teranga Logistique');
    await userEvent.type(
      within(dialog).getByLabelText(/^Adresse/),
      'https://sahelconseil.sn/teranga',
    );
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ajouter le lien' }));

    expect(await screen.findAllByText('Siège de Teranga Logistique')).not.toHaveLength(0);
    expect(screen.queryByText(/Modifications enregistrées/)).not.toBeInTheDocument();
  });

  it('présente une carte archivée en lecture seule', async () => {
    await signIn();
    renderRoute('/espace/cartes/demo-card-old/modifier');
    expect(await screen.findByText('Carte archivée')).toBeInTheDocument();
    expect(screen.getByLabelText(/^Prénom/)).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Enregistrer' })).not.toBeInTheDocument();
  });

  it('signale une carte introuvable', async () => {
    await signIn();
    renderRoute('/espace/cartes/inconnue/modifier');
    expect(await screen.findByText('Carte introuvable')).toBeInTheDocument();
  });
});
