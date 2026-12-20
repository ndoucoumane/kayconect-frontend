import { tokenStore } from './token-store';

const tokens = { accessToken: 'access', refreshToken: 'refresh' };

describe('tokenStore', () => {
  it('garde l’access token en mémoire uniquement', () => {
    tokenStore.save(tokens, true);
    expect(tokenStore.getAccessToken()).toBe('access');
    expect(JSON.stringify({ ...window.localStorage })).not.toContain('access"');
  });

  it('conserve le refresh token durablement seulement avec « Rester connecté »', () => {
    tokenStore.save(tokens, true);
    expect(window.localStorage.getItem('kayconnect.refreshToken')).toBe('refresh');
    expect(tokenStore.isRemembered()).toBe(true);

    tokenStore.save(tokens, false);
    expect(window.localStorage.getItem('kayconnect.refreshToken')).toBeNull();
    expect(window.sessionStorage.getItem('kayconnect.refreshToken')).toBe('refresh');
    expect(tokenStore.isRemembered()).toBe(false);
  });

  it('efface tout à la déconnexion', () => {
    tokenStore.save(tokens, true);
    tokenStore.clear();
    expect(tokenStore.getAccessToken()).toBeNull();
    expect(tokenStore.getRefreshToken()).toBeNull();
  });
});
