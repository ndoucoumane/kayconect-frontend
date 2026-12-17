import { AxiosError, AxiosHeaders } from 'axios';
import { ApiError, toApiError } from './api-error';

function axiosErrorWith(status: number, data: unknown) {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, null, {
    status,
    statusText: '',
    headers: {},
    config,
    data,
  });
}

describe('toApiError', () => {
  it('extrait le message et les erreurs de champ d’un ProblemDetail', () => {
    const error = toApiError(
      axiosErrorWith(400, {
        title: 'Bad Request',
        detail: 'Les données envoyées sont invalides.',
        errors: [{ field: 'email', message: 'Adresse email invalide.' }],
      }),
    );
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.message).toBe('Les données envoyées sont invalides.');
    expect(error.fieldErrors).toEqual({ email: 'Adresse email invalide.' });
  });

  it('signale une erreur réseau lorsqu’aucune réponse n’est reçue', () => {
    const error = toApiError(new AxiosError('Network Error', 'ERR_NETWORK'));
    expect(error.status).toBeNull();
    expect(error.message).toMatch(/Impossible de joindre le serveur/);
  });

  it('fournit un message adapté au statut quand le serveur ne détaille pas l’erreur', () => {
    expect(toApiError(axiosErrorWith(403, '')).message).toMatch(/pas l’autorisation/);
    expect(toApiError(axiosErrorWith(429, null)).message).toMatch(/Trop de tentatives/);
    expect(toApiError(axiosErrorWith(503, '<html>')).message).toMatch(/momentanément indisponible/);
    expect(toApiError(new AxiosError('timeout', 'ECONNABORTED')).message).toMatch(/trop de temps/);
  });

  it('produit un message générique pour une erreur inconnue', () => {
    expect(toApiError(new Error('boom')).message).toMatch(/erreur inattendue/);
  });
});
