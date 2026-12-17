import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import { ApiError } from './api-error';
import { setAuthHandlers } from './auth-handlers';
import { httpClient } from './http-client';
import { tokenStore } from './token-store';

const originalAdapter = httpClient.defaults.adapter;

/** Simule le backend : 401 tant que l'access token n'est pas « fresh ». */
function useFakeBackend() {
  const seen: (string | undefined)[] = [];
  const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
    const auth = config.headers.get('Authorization') as string | undefined;
    seen.push(auth);
    const ok = auth === 'Bearer fresh';
    const response = {
      data: ok ? { ok: true } : { detail: 'Session expirée' },
      status: ok ? 200 : 401,
      statusText: '',
      headers: {},
      config,
    };
    if (ok) return response;
    const { AxiosError } = await import('axios');
    throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, null, response);
  };
  httpClient.defaults.adapter = adapter;
  return seen;
}

afterEach(() => {
  if (originalAdapter) httpClient.defaults.adapter = originalAdapter;
  else delete httpClient.defaults.adapter;
  setAuthHandlers(null);
});

describe('httpClient — renouvellement de session', () => {
  it('rafraîchit une seule fois puis rejoue la requête avec le nouveau jeton', async () => {
    tokenStore.save({ accessToken: 'stale', refreshToken: 'r' }, false);
    const seen = useFakeBackend();
    const refresh = vi.fn(async () => {
      tokenStore.save({ accessToken: 'fresh', refreshToken: 'r2' }, false);
      return 'fresh';
    });
    setAuthHandlers({ refresh, onSessionExpired: vi.fn() });

    const [a, b] = await Promise.all([httpClient.get('/a'), httpClient.get('/b')]);
    expect(a.data).toEqual({ ok: true });
    expect(b.data).toEqual({ ok: true });
    expect(refresh).toHaveBeenCalledOnce();
    expect(seen.filter((value) => value === 'Bearer fresh')).toHaveLength(2);
  });

  it('signale l’expiration de session si le rafraîchissement échoue', async () => {
    tokenStore.save({ accessToken: 'stale', refreshToken: 'r' }, false);
    useFakeBackend();
    const onSessionExpired = vi.fn();
    setAuthHandlers({ refresh: async () => null, onSessionExpired });

    await expect(httpClient.get('/a')).rejects.toBeInstanceOf(ApiError);
    expect(onSessionExpired).toHaveBeenCalledOnce();
  });

  it('n’envoie pas de jeton sur les endpoints marqués skipAuth', async () => {
    tokenStore.save({ accessToken: 'stale', refreshToken: 'r' }, false);
    const seen = useFakeBackend();
    setAuthHandlers({ refresh: vi.fn(async () => 'fresh'), onSessionExpired: vi.fn() });
    await expect(httpClient.post('/auth/login', {}, { skipAuth: true })).rejects.toBeInstanceOf(
      ApiError,
    );
    expect(seen).toEqual([undefined]);
  });
});
