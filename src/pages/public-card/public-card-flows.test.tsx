import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { authService } from '@/features/auth/api';
import * as download from '@/lib/download';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { tokenStore } from '@/services/api/token-store';
import { renderRoute } from '@/test/render';

beforeAll(async () => {
  await import('@/pages/public-card/PublicCardPage');
  await import('@/pages/app/cards/QrCodePage');
  await import('@/layouts/app/AppLayout');
}, 30_000);

describe('Carte publique', () => {
  it('affiche la carte avec ses actions de contact actives', async () => {
    renderRoute('/cards/k7Qm2xPa');
    expect(await screen.findByRole('heading', { level: 1, name: 'Awa Diop' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Appeler/ })).toHaveAttribute(
      'href',
      'tel:+221771234567',
    );
    // Bouton de contact et icône à côté des réseaux sociaux.
    const whatsappLinks = screen.getAllByRole('link', { name: /WhatsApp/ });
    expect(whatsappLinks).toHaveLength(2);
    for (const whatsapp of whatsappLinks) {
      expect(whatsapp).toHaveAttribute('href', 'https://wa.me/221771234567');
      expect(whatsapp).toHaveAttribute('rel', 'noopener noreferrer');
    }
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/awa-diop',
    );
    expect(screen.queryByText(/Rue Carnot/)).not.toBeInTheDocument();
    expect(document.title).toMatch(
      /^Awa Diop — Directrice commerciale · Sahel Conseil \| ElysCard$/,
    );
  });

  it('télécharge la fiche contact et partage le lien', async () => {
    const save = vi.spyOn(download, 'saveBlob').mockImplementation(() => undefined);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    renderRoute('/cards/k7Qm2xPa');

    await userEvent.click(await screen.findByRole('button', { name: 'Ajouter aux contacts' }));
    expect(save).toHaveBeenCalledOnce();
    const [blob, filename] = save.mock.calls[0]!;
    expect(filename).toBe('awa-diop.vcf');
    expect(await (blob as Blob).text()).toContain('TEL;TYPE=CELL,VOICE:+221771234567');

    await userEvent.click(screen.getByRole('button', { name: 'Partager la carte' }));
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/\/c\/awa-diop$/));
    expect(await screen.findByText('Lien de la carte copié.')).toBeInTheDocument();
    save.mockRestore();
  });

  it('présente une carte non publiée comme indisponible', async () => {
    renderRoute('/cards/R4vN8sLe');
    expect(
      await screen.findByRole('heading', { name: 'Cette carte n’est pas disponible' }),
    ).toBeInTheDocument();
  });

  it('applique le design enregistré de la carte', async () => {
    tokenStore.save(await authService.login(DEMO_ACCOUNT), true);
    const { designService } = await import('@/features/design/api');
    await designService.saveCardDesign('demo-card-main', {
      templateKey: 'elyscard-classic',
      overrides: {
        sections: [
          { type: 'BIO', visible: false },
          { type: 'CONTACT_ACTIONS', visible: true },
          { type: 'SOCIAL_LINKS', visible: true },
          { type: 'LINKS', visible: true },
          { type: 'PORTFOLIO', visible: true },
          { type: 'DOCUMENTS', visible: true },
        ],
      },
      upgradeToLatest: false,
    });
    tokenStore.clear();
    renderRoute('/cards/k7Qm2xPa');
    await screen.findByRole('heading', { level: 1, name: 'Awa Diop' });
    expect(screen.queryByRole('region', { name: 'Description' })).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Coordonnées' })).toBeInTheDocument();
  });
});

describe('Page QR Code', () => {
  beforeEach(async () => {
    tokenStore.save(await authService.login(DEMO_ACCOUNT), true);
  });

  it('signale la démonstration, refuse des couleurs illisibles et applique un nouveau rendu', async () => {
    renderRoute('/espace/cartes/demo-card-main/qr-code');
    expect(await screen.findByText('Mode démonstration')).toBeInTheDocument();
    expect(
      await screen.findByRole('img', { name: /QR Code de la carte « Carte principale »/ }),
    ).toBeInTheDocument();

    const foreground = screen.getByRole('textbox', { name: 'Couleur du QR Code' });
    await userEvent.clear(foreground);
    await userEvent.type(foreground, 'C0C4CC');
    expect(
      screen.getByText(/contraste entre le QR Code et son fond est insuffisant/),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Appliquer' })).toBeDisabled();

    await userEvent.clear(foreground);
    await userEvent.type(foreground, '14265F');
    await userEvent.click(screen.getByRole('button', { name: 'Appliquer' }));
    expect(await screen.findByText(/Rendu mis à jour/)).toBeInTheDocument();
    expect(screen.getByText(/Version 2 du rendu/)).toBeInTheDocument();
  });

  it('télécharge le QR Code en SVG', async () => {
    const save = vi.spyOn(download, 'saveBlob').mockImplementation(() => undefined);
    renderRoute('/espace/cartes/demo-card-main/qr-code');
    const section = await screen.findByRole('region', { name: 'Télécharger' });
    await userEvent.click(within(section).getByRole('button', { name: 'Télécharger en SVG' }));
    await vi.waitFor(() => expect(save).toHaveBeenCalledOnce());
    expect(save.mock.calls[0]![1]).toBe('elyscard-qr-k7Qm2xPa-v1.svg');
    save.mockRestore();
  });
});
