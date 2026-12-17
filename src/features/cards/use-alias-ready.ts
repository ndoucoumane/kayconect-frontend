import { env } from '@/config/env';
import { useIdentifierAvailability } from '@/hooks/use-identifier-availability';
import { cardsService } from './api';
import { cardKeys } from './queries';

const host = env.publicAppUrl.replace(/^https?:\/\//, '');

/** Disponibilité d'un alias de carte pendant la saisie (statut affiché + possibilité d'enregistrer). */
export function useAliasAvailability(value: string, current?: string) {
  return useIdentifierAvailability(value, {
    current,
    queryKey: cardKeys.alias,
    check: (alias) => cardsService.checkAlias(alias),
    messages: {
      available: (alias) => `Disponible : ${host}/c/${alias}`,
      taken: 'Cet alias est déjà utilisé.',
      reserved: 'Cet alias est réservé.',
      invalid: (detail) => `Alias invalide : ${detail.charAt(0).toLowerCase()}${detail.slice(1)}`,
    },
  });
}

/** Vrai si l'alias saisi peut être enregistré (vide, inchangé ou confirmé disponible). */
export function useAliasReady(value: string, current?: string) {
  return useAliasAvailability(value, current).ready;
}
