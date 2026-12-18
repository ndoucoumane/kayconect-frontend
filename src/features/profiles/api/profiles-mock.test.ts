import { authService } from '@/features/auth/api';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { tokenStore } from '@/services/api/token-store';
import { profilesMock } from './profiles-mock';

beforeEach(async () => {
  tokenStore.save(await authService.login(DEMO_ACCOUNT), true);
});

describe('identifiant public de profil (démonstration)', () => {
  it('génère un identifiant à partir du nom, unique même entre homonymes', async () => {
    const first = await profilesMock.create({ firstName: 'Ndèye', lastName: 'Fall' });
    const second = await profilesMock.create({ firstName: 'Ndèye', lastName: 'Fall' });
    expect(first.slug).toBe('ndeye-fall');
    expect(second.slug).toMatch(/^ndeye-fall-[a-z0-9]{1,4}$/);
  });

  it('indique la disponibilité comme le backend', async () => {
    await expect(profilesMock.checkSlug('awa-diop')).resolves.toMatchObject({
      available: false,
      reason: 'TAKEN',
    });
    await expect(profilesMock.checkSlug('admin')).resolves.toMatchObject({
      available: false,
      reason: 'RESERVED',
    });
    await expect(profilesMock.checkSlug('Awa_Diop')).resolves.toMatchObject({
      available: false,
      reason: 'INVALID_FORMAT',
    });
    await expect(profilesMock.checkSlug('awa-diop-conseil')).resolves.toMatchObject({
      available: true,
    });
  });

  it('refuse un identifiant déjà pris ou réservé et accepte un identifiant libre', async () => {
    const other = await profilesMock.create({ firstName: 'Moussa', lastName: 'Sow' });
    await expect(profilesMock.changeSlug(other.id, 'awa-diop')).rejects.toMatchObject({
      code: 'SLUG_ALREADY_USED',
      status: 409,
    });
    await expect(profilesMock.changeSlug(other.id, 'login')).rejects.toMatchObject({
      code: 'SLUG_RESERVED',
    });
    await expect(profilesMock.changeSlug(other.id, 'moussa-sow-btp')).resolves.toMatchObject({
      slug: 'moussa-sow-btp',
    });
  });
});

describe('activation d’un profil (démonstration)', () => {
  it('désactive puis réactive un profil', async () => {
    const profile = await profilesMock.create({ firstName: 'Fatou', lastName: 'Ndiaye' });
    expect((await profilesMock.setActive(profile.id, false)).status).toBe('INACTIVE');
    expect((await profilesMock.get(profile.id)).status).toBe('INACTIVE');
    expect((await profilesMock.setActive(profile.id, true)).status).toBe('ACTIVE');
  });
});
