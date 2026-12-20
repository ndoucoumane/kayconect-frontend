import type { IdentifierAvailability } from '@/lib/public-identifier';

/** Statut d'une carte (backend : cards.domain.CardStatus). */
export type CardStatus = 'DRAFT' | 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED';

/** Carte numérique (backend : cards.web.CardResponse). */
export type Card = {
  id: string;
  profileId: string;
  organizationId?: string | undefined;
  holderUserId?: string | undefined;
  /** Identifiant public opaque et permanent. */
  publicId: string;
  /** URL permanente à encoder dans le QR Code ou la puce NFC. */
  permanentUrl: string;
  alias?: string | undefined;
  aliasUrl?: string | undefined;
  label: string;
  headline?: string | undefined;
  status: CardStatus;
  primary: boolean;
  publishedAt?: string | undefined;
  suspendedAt?: string | undefined;
  /** Suspension par l'administration KayConnect : seule elle peut la lever. */
  platformSuspendedAt?: string | undefined;
  archivedAt?: string | undefined;
  createdAt: string;
  updatedAt: string;
};

/** Création d'une carte (backend : CreateCardRequest). */
export type CreateCardInput = {
  profileId: string;
  label: string;
  headline?: string | undefined;
  alias?: string | undefined;
};

/** Remplacement de la présentation (backend : UpdateCardRequest). L'URL publique ne change pas. */
export type UpdateCardInput = {
  profileId: string;
  label: string;
  headline?: string | undefined;
};

/** Disponibilité d'un alias (backend : AliasAvailabilityResponse). */
export type AliasAvailability = IdentifierAvailability & { alias: string };

/** Changements d'état d'une carte (POST /cards/{id}/{action}). */
export type CardLifecycleAction =
  'publish' | 'suspend' | 'reactivate' | 'archive' | 'duplicate' | 'make-primary';
