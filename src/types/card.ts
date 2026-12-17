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
  /** Suspension par l'administration KayConect : seule elle peut la lever. */
  platformSuspendedAt?: string | undefined;
  archivedAt?: string | undefined;
  createdAt: string;
  updatedAt: string;
};
