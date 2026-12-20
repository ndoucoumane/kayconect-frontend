import { parseEnv } from './env';

describe('parseEnv', () => {
  it('normalise les URL et applique la source de données par défaut', () => {
    expect(
      parseEnv({
        VITE_API_BASE_URL: 'http://localhost:8080/api/v1/',
        VITE_PUBLIC_APP_URL: 'https://kayconnect.com/',
      }),
    ).toEqual({
      apiBaseUrl: 'http://localhost:8080/api/v1',
      publicAppUrl: 'https://kayconnect.com',
      dataSource: 'mock',
    });
  });

  it('refuse une configuration invalide avec un message explicite', () => {
    expect(() =>
      parseEnv({
        VITE_API_BASE_URL: 'pas-une-url',
        VITE_PUBLIC_APP_URL: 'http://localhost:3000',
        VITE_DATA_SOURCE: 'prod',
      }),
    ).toThrow(/VITE_API_BASE_URL.*VITE_DATA_SOURCE/);
  });
});
