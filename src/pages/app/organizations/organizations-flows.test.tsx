import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { authService } from '@/features/auth/api';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { tokenStore } from '@/services/api/token-store';
import { renderRoute } from '@/test/render';
import { organizationsService } from '@/features/organizations/api';

beforeAll(async () => {
  await import('@/layouts/app/AppLayout');
  await import('@/pages/app/organizations/OrganizationsPage');
  await import('@/pages/app/organizations/OrganizationLayout');
  await import('@/pages/app/organizations/OrganizationOverviewPage');
  await import('@/pages/app/organizations/OrganizationMembersPage');
  await import('@/pages/app/organizations/OrganizationUnitsPage');
  await import('@/pages/app/organizations/OrganizationCardsPage');
  await import('@/pages/app/organizations/OrganizationDesignPage');
  await import('@/pages/app/organizations/OrganizationSettingsPage');
  await import('@/pages/app/organizations/InvitationPage');
  await import('@/pages/app/cards/CardsListPage');
}, 30_000);

const COLLEAGUE = {
  email: 'cheikh.mbaye@teranga.sn',
  password: 'Baobab-Lumineux-2027',
  firstName: 'Cheikh',
  lastName: 'Mbaye',
};

const signIn = async (credentials: { email: string; password: string } = DEMO_ACCOUNT) =>
  tokenStore.save(await authService.login(credentials), true);

async function createOrganization() {
  const { router } = renderRoute('/espace/entreprise');
  await userEvent.click(
    (await screen.findAllByRole('button', { name: /Créer une organisation/ }))[0]!,
  );
  const dialog = await screen.findByRole('dialog', { name: 'Créer une organisation' });
  await userEvent.type(
    within(dialog).getByLabelText(/Nom de l’organisation/),
    'Teranga Logistique',
  );
  await userEvent.type(within(dialog).getByLabelText(/NINEA/), '0123456789');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Créer l’organisation' }));
  await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/espace\/entreprise\/.+/));
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Teranga Logistique' }),
  ).toBeInTheDocument();
  return { router, orgId: router.state.location.pathname.split('/').at(-1)! };
}

describe('Espace entreprise', () => {
  it('crée une organisation, invite un collaborateur qui accepte depuis son lien', async () => {
    await authService.register({ ...COLLEAGUE, locale: 'fr' });
    await signIn();
    const { router, orgId } = await createOrganization();
    expect(screen.getByText('Propriétaire')).toBeInTheDocument();

    await router.navigate(`/espace/entreprise/${orgId}/membres`);
    const invitations = await screen.findByRole('region', { name: 'Invitations' });
    await userEvent.type(within(invitations).getByLabelText('Adresse email'), COLLEAGUE.email);
    await userEvent.selectOptions(within(invitations).getByLabelText('Rôle'), 'MANAGER');
    await userEvent.click(within(invitations).getByRole('button', { name: /Inviter/ }));
    expect(
      await within(invitations).findByText(
        `Invitation envoyée à ${COLLEAGUE.email}, valable 7 jours.`,
      ),
    ).toBeInTheDocument();
    // Une seule invitation en attente par adresse.
    await userEvent.type(within(invitations).getByLabelText('Adresse email'), COLLEAGUE.email);
    await userEvent.click(within(invitations).getByRole('button', { name: /Inviter/ }));
    expect(
      await within(invitations).findByText(
        'Une invitation est déjà en attente pour cette adresse.',
      ),
    ).toBeInTheDocument();

    // Le collaborateur ouvre le lien reçu par email.
    const token = (await import('@/mocks/demo-store')).demoOrganizations()[orgId]!.invitations[0]!
      .token;
    await signIn(COLLEAGUE);
    await router.navigate(`/espace/invitations?token=${token}`);
    expect(
      await screen.findByRole('heading', { name: 'Rejoindre Teranga Logistique' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Rejoindre l’organisation' }));
    await waitFor(() => expect(router.state.location.pathname).toBe(`/espace/entreprise/${orgId}`));
    expect(await screen.findByText('Responsable')).toBeInTheDocument();
  });

  it('organise les services, attribue une carte d’entreprise et applique le design', async () => {
    await signIn();
    const { router, orgId } = await createOrganization();

    await router.navigate(`/espace/entreprise/${orgId}/services`);
    await userEvent.click(await screen.findByRole('button', { name: /Nouveau service/ }));
    let dialog = await screen.findByRole('dialog', { name: 'Nouveau service' });
    await userEvent.type(within(dialog).getByLabelText(/^Nom/), 'Commercial');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText('Commercial')).toBeInTheDocument();

    await router.navigate(`/espace/entreprise/${orgId}/membres`);
    const members = await screen.findByRole('region', { name: 'Membres' });
    await userEvent.click(await within(members).findByRole('button', { name: 'Affecter' }));
    dialog = await screen.findByRole('dialog', { name: /Affectation de Awa Diop/ });
    await userEvent.selectOptions(within(dialog).getByLabelText('Département'), 'Commercial');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(within(members).getByText('Commercial')).toBeInTheDocument());

    await router.navigate(`/espace/entreprise/${orgId}/cartes`);
    await userEvent.click(await screen.findByRole('button', { name: /Nouvelle carte/ }));
    dialog = await screen.findByRole('dialog', { name: 'Nouvelle carte d’entreprise' });
    await userEvent.selectOptions(
      within(dialog).getByLabelText(/Collaborateur titulaire/),
      'Awa Diop',
    );
    await userEvent.type(within(dialog).getByLabelText(/Fonction/), 'Directrice commerciale');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Créer la carte' }));
    const cards = await screen.findByRole('region', { name: 'Cartes de l’entreprise' });
    expect(await within(cards).findByText(/Carte de Awa Diop/)).toBeInTheDocument();
    expect(within(cards).getByRole('link', { name: /Modifier/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/espace\/cartes\/.+\/modifier$/),
    );

    // Le titulaire la retrouve dans « Mes cartes ».
    await router.navigate('/espace/cartes');
    const assigned = await screen.findByRole('region', { name: 'Cartes de votre entreprise' });
    expect(within(assigned).getByText(/Carte de Awa Diop/)).toBeInTheDocument();

    await router.navigate(`/espace/entreprise/${orgId}/design`);
    // Modèle premium : refusé tant que l'organisation n'a pas d'offre premium.
    await userEvent.click(await screen.findByRole('radio', { name: /Nuit/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer le design' }));
    expect(
      await screen.findByText('Ce modèle est réservé aux offres premium.'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('radio', { name: /Classique/ }));
    fireEvent.change(screen.getByLabelText('Couleur principale'), { target: { value: '#14794c' } });
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer le design' }));
    expect(await screen.findByText(/Design de l’entreprise enregistré/)).toBeInTheDocument();
    const saved = await organizationsService.design(orgId);
    expect(saved.templateKey).toBe('kayconnect-classic');
    expect(saved.overrides?.colors?.primary).toBe('#14794C');
  });

  it('empêche le dernier propriétaire de quitter l’organisation', async () => {
    await signIn();
    const { router, orgId } = await createOrganization();
    await router.navigate(`/espace/entreprise/${orgId}/parametres`);
    await userEvent.click(await screen.findByRole('button', { name: /Quitter l’organisation/ }));
    const confirm = await screen.findByRole('dialog', { name: /Quitter Teranga Logistique/ });
    await userEvent.click(within(confirm).getByRole('button', { name: 'Quitter l’organisation' }));
    expect(await screen.findByText(/Vous êtes le dernier propriétaire/)).toBeInTheDocument();
  });
});
