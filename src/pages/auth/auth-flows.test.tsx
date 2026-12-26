import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { renderRoute } from '@/test/render';

async function fillLogin(email: string, password: string) {
  await userEvent.type(await screen.findByLabelText('Adresse email'), email);
  await userEvent.type(screen.getByLabelText('Mot de passe'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }));
}

describe('Connexion', () => {
  it('valide les champs avant envoi', async () => {
    renderRoute('/connexion');
    await userEvent.click(await screen.findByRole('button', { name: 'Se connecter' }));
    expect(await screen.findByText('Saisissez votre adresse email.')).toBeInTheDocument();
    expect(screen.getByText('Saisissez votre mot de passe.')).toBeInTheDocument();
  });

  it('affiche l’erreur du serveur pour des identifiants incorrects', async () => {
    renderRoute('/connexion');
    await fillLogin(DEMO_ACCOUNT.email, 'mauvais-mot-de-passe');
    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou mot de passe incorrect.');
  });

  it('connecte le compte de démonstration et ouvre la page demandée', async () => {
    const { router } = renderRoute('/connexion?redirection=%2Fespace');
    await fillLogin(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Vue d’ensemble' }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/espace');
  });

  it('refuse une redirection vers un site externe', async () => {
    const { router } = renderRoute('/connexion?redirection=%2F%2Fevil.example');
    await fillLogin(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
    await screen.findByRole('heading', { level: 1, name: 'Vue d’ensemble' });
    expect(router.state.location.pathname).toBe('/espace');
  });
});

describe('Espace connecté', () => {
  it('redirige un visiteur anonyme vers la connexion', async () => {
    const { router } = renderRoute('/espace');
    expect(
      await screen.findByRole('heading', { name: 'Bon retour parmi nous' }),
    ).toBeInTheDocument();
    expect(router.state.location.search).toBe('?redirection=%2Fespace');
  });

  it('déconnecte et revient à l’accueil', async () => {
    const { router } = renderRoute('/connexion');
    await fillLogin(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
    await userEvent.click(await screen.findByRole('button', { name: 'Menu du compte' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Se déconnecter' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
    expect(window.localStorage.getItem('elyscard.refreshToken')).toBeNull();
  });
});

describe('Inscription', () => {
  it('refuse un mot de passe courant puis confirme l’inscription', async () => {
    renderRoute('/inscription');
    await userEvent.type(await screen.findByLabelText(/Prénom/), 'Moussa');
    await userEvent.type(screen.getByLabelText(/^Nom/), 'Sow');
    await userEvent.type(screen.getByLabelText(/Adresse email/), 'moussa.sow@exemple.sn');
    const password = screen.getByLabelText(/^Mot de passe/);
    await userEvent.type(password, 'azerty1234');
    await userEvent.click(screen.getByRole('checkbox'));
    await userEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));
    expect(await screen.findByText('Ce mot de passe est trop courant.')).toBeInTheDocument();

    await userEvent.clear(password);
    await userEvent.type(password, 'Baobab-Dakar-2027');
    await userEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));
    expect(
      await screen.findByRole('heading', { name: 'Vérifiez votre boîte mail' }),
    ).toBeInTheDocument();
    expect(screen.getByText('moussa.sow@exemple.sn')).toBeInTheDocument();
  });
});

describe('Mot de passe oublié et réinitialisation', () => {
  it('confirme l’envoi sans révéler si le compte existe', async () => {
    renderRoute('/mot-de-passe-oublie');
    await userEvent.type(await screen.findByLabelText('Adresse email'), 'inconnu@exemple.sn');
    await userEvent.click(screen.getByRole('button', { name: 'Recevoir le lien' }));
    expect(await screen.findByText(/Si cette adresse correspond à un compte/)).toBeInTheDocument();
  });

  it('signale un lien sans jeton', async () => {
    renderRoute('/reinitialiser-mot-de-passe');
    expect(await screen.findByRole('heading', { name: 'Lien incomplet' })).toBeInTheDocument();
  });

  it('suit le lien de l’email du backend et renvoie vers la connexion avec un message', async () => {
    const { router } = renderRoute('/reset-password?token=demo');
    const password = await screen.findByLabelText('Nouveau mot de passe');
    expect(router.state.location.pathname).toBe('/reinitialiser-mot-de-passe');
    await userEvent.type(password, 'Baobab-Dakar-2027');
    await userEvent.type(screen.getByLabelText('Confirmer le mot de passe'), 'Baobab-Dakar-2027');
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer le mot de passe' }));
    expect(await screen.findByText(/Votre mot de passe a été modifié/)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/connexion');
  });

  it('affiche l’erreur d’un lien expiré', async () => {
    renderRoute('/reinitialiser-mot-de-passe?token=expire');
    await userEvent.type(await screen.findByLabelText('Nouveau mot de passe'), 'Baobab-Dakar-2027');
    await userEvent.type(screen.getByLabelText('Confirmer le mot de passe'), 'Baobab-Dakar-2027');
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer le mot de passe' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/invalide ou a expiré/);
  });
});

describe('Vérification de l’adresse email', () => {
  it('confirme l’adresse depuis le lien du backend', async () => {
    renderRoute('/verify-email?token=demo');
    expect(
      await screen.findByRole('heading', { name: 'Adresse email confirmée' }),
    ).toBeInTheDocument();
  });

  it('propose de renvoyer un lien si le jeton est invalide', async () => {
    renderRoute('/verifier-email?token=faux');
    expect(
      await screen.findByRole('heading', { name: 'Lien invalide ou expiré' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Recevoir un nouveau lien' })).toBeInTheDocument();
  });
});
