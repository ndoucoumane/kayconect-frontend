import type {
  AuditEvent,
  AuditVerification,
  CardProductSettings,
  DeliveryZoneSettings,
  NotificationStatus,
  OrderAdvanceInput,
  PageQuery,
  PlatformCard,
  PlatformCardOrder,
  PlatformCardProduct,
  PlatformDeliveryZone,
  PlatformNotification,
  PlatformOrganization,
  PlatformPayment,
  PlatformRole,
  PlatformStatistics,
  PlatformSubscription,
  PlatformUser,
  StockMovement,
  StockMovementInput,
} from '@/types/admin';
import type { AccountStatus } from '@/types/auth';
import type { CardStatus } from '@/types/card';
import type { Page } from '@/types/common';
import type { OrganizationStatus } from '@/types/organization';
import type { CardOrderStatus } from '@/types/physical-card';
import type { PaymentStatus, SubscriptionStatus } from '@/types/subscription';

export type UserFilters = PageQuery & {
  query?: string | undefined;
  status?: AccountStatus | undefined;
  platformRole?: PlatformRole | undefined;
};
export type CardFilters = PageQuery & {
  /** Identifiant public ou alias exact. */
  query?: string | undefined;
  status?: CardStatus | undefined;
};
export type OrganizationFilters = PageQuery & {
  query?: string | undefined;
  status?: OrganizationStatus | undefined;
};
export type OrderFilters = PageQuery & {
  status?: CardOrderStatus | undefined;
  reference?: string | undefined;
};
export type PaymentFilters = PageQuery & {
  status?: PaymentStatus | undefined;
  reference?: string | undefined;
};
export type SubscriptionFilters = PageQuery & {
  planCode?: string | undefined;
  status?: SubscriptionStatus | undefined;
};
export type NotificationFilters = PageQuery & { status?: NotificationStatus | undefined };

/** Motif facultatif, conservé au journal d'audit. */
export type Reason = string | undefined;

/** Administration de la plateforme (backend : routes /platform, réservées aux SUPER_ADMIN). */
export type AdminService = {
  statistics(): Promise<PlatformStatistics>;

  users(filters: UserFilters): Promise<Page<PlatformUser>>;
  user(userId: string): Promise<PlatformUser>;
  userAction(
    userId: string,
    action: 'suspend' | 'reactivate' | 'deactivate',
    reason: Reason,
  ): Promise<PlatformUser>;
  changeRole(userId: string, platformRole: PlatformRole, reason: Reason): Promise<PlatformUser>;

  cards(filters: CardFilters): Promise<Page<PlatformCard>>;
  cardAction(
    cardId: string,
    action: 'suspend' | 'reactivate',
    reason: Reason,
  ): Promise<PlatformCard>;

  organizations(filters: OrganizationFilters): Promise<Page<PlatformOrganization>>;
  organizationAction(
    orgId: string,
    action: 'suspend' | 'reactivate',
    reason: Reason,
  ): Promise<PlatformOrganization>;

  subscriptions(filters: SubscriptionFilters): Promise<Page<PlatformSubscription>>;

  payments(filters: PaymentFilters): Promise<Page<PlatformPayment>>;
  confirmPayment(
    paymentId: string,
    providerReference: string | undefined,
  ): Promise<PlatformPayment>;
  refundPayment(
    paymentId: string,
    input: { refundReference?: string | undefined; reason?: string | undefined },
  ): Promise<PlatformPayment>;
  cancelPayment(paymentId: string): Promise<PlatformPayment>;

  orders(filters: OrderFilters): Promise<Page<PlatformCardOrder>>;
  order(orderId: string): Promise<PlatformCardOrder>;
  confirmOrderPayment(
    orderId: string,
    providerReference: string | undefined,
  ): Promise<PlatformCardOrder>;
  cancelOrder(orderId: string, reason: Reason): Promise<PlatformCardOrder>;
  refundOrder(
    orderId: string,
    input: { refundReference?: string | undefined; reason?: string | undefined },
  ): Promise<PlatformCardOrder>;
  advanceOrder(orderId: string, input: OrderAdvanceInput): Promise<PlatformCardOrder>;

  products(): Promise<PlatformCardProduct[]>;
  updateProduct(code: string, settings: CardProductSettings): Promise<PlatformCardProduct>;
  stockMovements(code: string, query: PageQuery): Promise<Page<StockMovement>>;
  recordStockMovement(code: string, input: StockMovementInput): Promise<StockMovement>;

  deliveryZones(): Promise<PlatformDeliveryZone[]>;
  updateDeliveryZone(code: string, settings: DeliveryZoneSettings): Promise<PlatformDeliveryZone>;

  notifications(filters: NotificationFilters): Promise<Page<PlatformNotification>>;
  retryNotification(notificationId: string): Promise<PlatformNotification>;

  auditEvents(query: PageQuery): Promise<Page<AuditEvent>>;
  verifyAudit(): Promise<AuditVerification>;
};
