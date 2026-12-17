import type { PublicContactRequest } from '@/types/contact';
import type { PublicCard, PublicEventType } from '@/types/public-card';

export type PublicCardService = {
  /** Contenu public d'une carte active (404 si brouillon, suspendue, archivée ou profil désactivé). */
  get(publicId: string): Promise<PublicCard>;
  /** URL absolue de la fiche contact (.vcf), ou null si elle est produite par le navigateur. */
  vcardUrl(card: PublicCard): string | null;
  /** Fiche contact produite par le navigateur (démonstration uniquement). */
  vcardFile(card: PublicCard): Promise<{ blob: Blob; filename: string }>;
  /** Coordonnées laissées par le visiteur au titulaire de la carte (consentement obligatoire). */
  submitContactRequest(
    publicId: string,
    request: PublicContactRequest,
  ): Promise<{ message: string }>;
  /** Signale une action du visiteur (sans effet bloquant en cas d'échec). */
  report(publicId: string, type: PublicEventType): Promise<void>;
};
