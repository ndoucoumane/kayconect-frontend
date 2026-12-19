import type { AccountStatus } from './auth';
import type { Card, CardStatus } from './card';
import type { OrganizationStatus } from './organization';
import type { CardOrder, CardOrderStatus } from './physical-card';
import type { CardProduct, DeliveryZone } from './pricing';
import type { BillingPeriod, Payment, SubscriptionStatus } from './subscription';

/** Rôle sur la plateforme (backend : identity.PlatformRole). SUPER_ADMIN : accès à l'administration. */
export type PlatformRole = 'NONE' | 'SUPER_ADMIN';

/** Statistiques globales (GET /platform/statistics), comptes par statut. */
export type PlatformStatistics = {
  usersByStatus: Partial<Record<AccountStatus, number>>;
  activeSuperAdmins: number;
  organizationsByStatus: Partial<Record<OrganizationStatus, number>>;
  cardsByStatus: Partial<Record<CardStatus, number>>;
  activePaidSubscriptionsByPlan: Record<string, number>;
  activeTrials: number;
  /** Factures moins avoirs, 12 derniers mois (mois au format AAAA-MM). */
  revenueByMonth: { month: string; amount: number }[];
  cardOrdersByStatus: Partial<Record<CardOrderStatus, number>>;
  activeNfcChips: number;
  scansLast30Days: number;
  computedAt: string;
};

/** Compte vu par l'administration (GET /platform/users) ; `memberships` sur le détail seulement. */
export type PlatformUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | undefined;
  status: AccountStatus;
  platformRole: PlatformRole;
  createdAt: string;
  memberships?: { membershipId: string; organizationId: string; role: string }[] | undefined;
};

/** Organisation vue par l'administration (GET /platform/organizations). */
export type PlatformOrganization = {
  id: string;
  name: string;
  slug: string;
  legalName?: string | undefined;
  registrationNumber?: string | undefined;
  taxId?: string | undefined;
  email?: string | undefined;
  phone?: string | undefined;
  city?: string | undefined;
  countryCode?: string | undefined;
  status: OrganizationStatus;
  /** Collaborateurs actifs (détail et actions seulement). */
  usedSeats?: number | undefined;
  createdAt: string;
};

/** Abonnement vu par l'administration (GET /platform/subscriptions). */
export type PlatformSubscription = {
  id: string;
  userId?: string | undefined;
  organizationId?: string | undefined;
  planCode: string;
  planName: string;
  billingPeriod?: BillingPeriod | undefined;
  seats: number;
  trial: boolean;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  accessEnd?: string | undefined;
  billingUserId?: string | undefined;
};

/** Paiement vu par l'administration : celui du client, avec son demandeur. */
export type PlatformPayment = Payment & { requestedBy?: string | undefined };

/** Commande vue par l'administration : celle du client, avec ses informations de traitement. */
export type PlatformCardOrder = CardOrder & {
  organizationId?: string | undefined;
  requestedBy?: string | undefined;
  provider?: string | undefined;
  providerReference?: string | undefined;
  refundedAt?: string | undefined;
};

/** Support physique vu par l'administration : celui du catalogue, avec son stock. */
export type PlatformCardProduct = CardProduct & {
  stockQuantity: number;
  available: boolean;
  displayOrder: number;
};

export type PlatformDeliveryZone = DeliveryZone & { available: boolean; displayOrder: number };

/** RESTOCK et ADJUSTMENT sont saisis ; RESERVATION et RELEASE suivent les commandes. */
export type StockMovementKind = 'RESTOCK' | 'ADJUSTMENT' | 'RESERVATION' | 'RELEASE';

export type StockMovement = {
  id: string;
  kind: StockMovementKind;
  /** Variation signée. */
  quantity: number;
  stockAfter: number;
  orderId?: string | undefined;
  note?: string | undefined;
  occurredAt: string;
};

export type StockMovementInput = {
  kind: 'RESTOCK' | 'ADJUSTMENT';
  quantity: number;
  note?: string | undefined;
};

/** Réglages d'un support (PUT /platform/card-products/{code}). */
export type CardProductSettings = {
  name: string;
  description?: string | undefined;
  unitPrice: number;
  available: boolean;
  displayOrder: number;
};

/** Réglages d'une zone (PUT /platform/delivery-zones/{code}). */
export type DeliveryZoneSettings = {
  name: string;
  fee: number;
  available: boolean;
  displayOrder: number;
};

/** Étapes saisies par l'atelier : PAID → IN_PRODUCTION → SHIPPED ou READY_FOR_PICKUP → DELIVERED. */
export type OrderAdvanceInput = {
  status: 'IN_PRODUCTION' | 'SHIPPED' | 'READY_FOR_PICKUP' | 'DELIVERED';
  carrier?: string | undefined;
  trackingNumber?: string | undefined;
  note?: string | undefined;
};

export type NotificationStatus = 'PENDING' | 'SENT' | 'ABANDONED';

/** Notification envoyée par la plateforme (GET /platform/notifications), sans son contenu. */
export type PlatformNotification = {
  id: string;
  channel: string;
  category: string;
  type: string;
  recipientUserId?: string | undefined;
  recipientAddress: string;
  subject?: string | undefined;
  /** Contenu sensible (lien de connexion…) : jamais renvoyé une seconde fois. */
  sensitive: boolean;
  status: NotificationStatus;
  attempts: number;
  lastError?: string | undefined;
  sentAt?: string | undefined;
  createdAt: string;
};

/** Événement du journal d'audit, chaîné par empreintes (GET /platform/audit-events). */
export type AuditEvent = {
  sequence: number;
  id: string;
  occurredAt: string;
  actorId?: string | undefined;
  organizationId?: string | undefined;
  action: string;
  targetType?: string | undefined;
  targetId?: string | undefined;
  details: Record<string, unknown>;
  previousHash?: string | undefined;
  hash: string;
};

export type AuditVerification = {
  checkedEntries: number;
  valid: boolean;
  lastHash?: string | undefined;
};

/** Carte vue par l'administration : celle du client. */
export type PlatformCard = Card;

export type PageQuery = { page?: number | undefined; size?: number | undefined };
