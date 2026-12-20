import { authService } from '@/features/auth/api';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { tokenStore } from '@/services/api/token-store';
import { DEFAULT_QR_SETTINGS } from '@/types/qr';
import { qrMock } from './api/qr-mock';
import { qrColorProblem, renderQrSvg } from './qr-render';

beforeEach(async () => {
  tokenStore.save(await authService.login(DEMO_ACCOUNT), true);
});

describe('qrColorProblem', () => {
  it('applique les règles du backend', () => {
    expect(qrColorProblem({ foregroundColor: '#000000', backgroundColor: '#FFFFFF' })).toBeNull();
    expect(qrColorProblem({ foregroundColor: '#14265F', backgroundColor: '#F7F8FC' })).toBeNull();
    expect(qrColorProblem({ foregroundColor: '#FFFFFF', backgroundColor: '#000000' })).toMatch(
      /plus foncé/,
    );
    expect(qrColorProblem({ foregroundColor: '#9299A5', backgroundColor: '#FFFFFF' })).toMatch(
      /contraste/,
    );
  });
});

describe('QR Code (démonstration)', () => {
  it('encode l’URL permanente avec la source « qr » et les réglages recommandés', async () => {
    const qr = await qrMock.get('demo-card-main');
    expect(qr.encodedUrl).toMatch(/\/cards\/k7Qm2xPa\?src=qr$/);
    expect(qr).toMatchObject({ ...DEFAULT_QR_SETTINGS, renderVersion: 1 });
  });

  it('régénère le rendu sans changer l’adresse et refuse des couleurs illisibles', async () => {
    const before = await qrMock.get('demo-card-main');
    const after = await qrMock.update('demo-card-main', {
      ...DEFAULT_QR_SETTINGS,
      foregroundColor: '#14265F',
    });
    expect(after.renderVersion).toBe(2);
    expect(after.encodedUrl).toBe(before.encodedUrl);
    await expect(
      qrMock.update('demo-card-main', {
        ...DEFAULT_QR_SETTINGS,
        foregroundColor: '#FFFFFF',
        backgroundColor: '#000000',
      }),
    ).rejects.toMatchObject({ code: 'QR_COLORS_INVERTED' });
    await expect(qrMock.download('demo-card-old', 'svg')).rejects.toMatchObject({
      code: 'CARD_ARCHIVED',
    });
  });

  it('produit un SVG avec les couleurs choisies', async () => {
    const svg = await renderQrSvg('https://kayconnect.com/p/k7Qm2xPa?src=qr', {
      ...DEFAULT_QR_SETTINGS,
      foregroundColor: '#14265F',
    });
    expect(svg).toMatch(/^<svg/);
    expect(svg.toLowerCase()).toContain('#14265f');
    const { filename } = await qrMock.download('demo-card-main', 'svg');
    expect(filename).toBe('kayconnect-qr-k7Qm2xPa-v1.svg');
  });
});
