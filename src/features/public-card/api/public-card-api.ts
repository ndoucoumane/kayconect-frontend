import { env } from '@/config/env';
import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { PublicCard } from '@/types/public-card';
import type { PublicCardService } from './public-card-service';

/** Origine de l'API : les chemins renvoyés par le backend (vCard) en sont relatifs. */
const apiOrigin = new URL(env.apiBaseUrl).origin;

export const publicCardApi: PublicCardService = {
  async get(publicId) {
    const { data } = await httpClient.get<PublicCard>(endpoints.public.card(publicId), {
      skipAuth: true,
    });
    return data;
  },

  vcardUrl(card) {
    return card.actions.vcard ? new URL(card.actions.vcard, apiOrigin).toString() : null;
  },

  async vcardFile() {
    throw new Error('La fiche contact est téléchargée directement depuis le serveur.');
  },

  async submitContactRequest(publicId, request) {
    const { data } = await httpClient.post<{ message: string }>(
      endpoints.public.contactRequest(publicId),
      request,
      {
        skipAuth: true,
      },
    );
    return data;
  },

  async report(publicId, type) {
    try {
      await httpClient.post(endpoints.public.events(publicId), { type }, { skipAuth: true });
    } catch {
      // Mesure d'audience : un échec ne doit jamais gêner le visiteur.
    }
  },
};
