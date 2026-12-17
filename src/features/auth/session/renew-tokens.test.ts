import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { tokenStore } from '@/services/api/token-store';
import { authService } from '../api';
import { renewTokens } from './renew-tokens';

describe('renewTokens', () => {
  it('ne réutilise jamais un refresh token, même pour des appels simultanés', async () => {
    tokenStore.save(await authService.login(DEMO_ACCOUNT), true);
    const refreshSpy = vi.spyOn(authService, 'refresh');

    const [first, second] = await Promise.all([renewTokens(), renewTokens()]);

    expect(refreshSpy).toHaveBeenCalledOnce();
    expect(first).not.toBeNull();
    expect(second).toBe(first);
    // La session reste valide : le jeton renouvelé peut à son tour être renouvelé.
    expect(await renewTokens()).not.toBeNull();
    refreshSpy.mockRestore();
  });

  it('efface la session si le refresh token est refusé', async () => {
    tokenStore.save({ accessToken: 'a', refreshToken: 'inconnu' }, true);
    expect(await renewTokens()).toBeNull();
    expect(tokenStore.getRefreshToken()).toBeNull();
  });
});
