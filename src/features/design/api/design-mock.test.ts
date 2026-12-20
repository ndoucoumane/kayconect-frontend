import { authService } from '@/features/auth/api';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { tokenStore } from '@/services/api/token-store';
import { designMock } from './design-mock';

beforeEach(async () => {
  tokenStore.save(await authService.login(DEMO_ACCOUNT), true);
});

describe('design (démonstration)', () => {
  it('signale les modèles premium non inclus dans l’offre', async () => {
    const templates = await designMock.listTemplates();
    expect(templates.map((item) => [item.key, item.accessible])).toEqual([
      ['kayconnect-classic', true],
      ['kayconnect-nuit', false],
    ]);
  });

  it('refuse un modèle premium et un design illisible', async () => {
    await expect(
      designMock.saveCardDesign('demo-card-main', {
        templateKey: 'kayconnect-nuit',
        upgradeToLatest: false,
      }),
    ).rejects.toMatchObject({ code: 'TEMPLATE_PREMIUM' });
    await expect(
      designMock.saveCardDesign('demo-card-main', {
        templateKey: 'kayconnect-classic',
        overrides: { colors: { text: '#F5F7FA' } },
        upgradeToLatest: false,
      }),
    ).rejects.toMatchObject({ code: 'INVALID_DESIGN' });
  });

  it('enregistre puis réinitialise le design d’une carte', async () => {
    expect((await designMock.getCardDesign('demo-card-main')).customized).toBe(false);
    const saved = await designMock.saveCardDesign('demo-card-main', {
      templateKey: 'kayconnect-classic',
      overrides: { layout: 'BANNER' },
      upgradeToLatest: false,
    });
    expect(saved).toMatchObject({ customized: true, overrides: { layout: 'BANNER' } });
    expect(saved.design.layout).toBe('BANNER');

    const reset = await designMock.resetCardDesign('demo-card-main');
    expect(reset.customized).toBe(false);
    expect(reset.design.layout).toBe('CLASSIC');
  });

  it('refuse de modifier une carte archivée', async () => {
    await expect(
      designMock.saveCardDesign('demo-card-old', {
        templateKey: 'kayconnect-classic',
        upgradeToLatest: false,
      }),
    ).rejects.toMatchObject({ code: 'CARD_ARCHIVED' });
  });
});
