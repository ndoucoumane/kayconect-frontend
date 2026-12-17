import { useIdentifierAvailability } from '@/hooks/use-identifier-availability';
import { profilesService } from './api';
import { profileKeys } from './queries';

/** Disponibilité d'un identifiant de profil pendant la saisie (statut affiché + possibilité d'enregistrer). */
export function useSlugAvailability(value: string, current?: string) {
  return useIdentifierAvailability(value, {
    current,
    queryKey: profileKeys.slug,
    check: (slug) => profilesService.checkSlug(slug),
    messages: {
      available: (slug) => `Disponible : votre fiche contact s’appellera ${slug}.vcf`,
      taken: 'Cet identifiant est déjà utilisé par un autre profil.',
      reserved: 'Cet identifiant est réservé.',
      invalid: (detail) =>
        `Identifiant invalide : ${detail.charAt(0).toLowerCase()}${detail.slice(1)}`,
    },
  });
}
