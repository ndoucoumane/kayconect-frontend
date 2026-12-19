import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type {
  AuditEvent,
  AuditVerification,
  PlatformCard,
  PlatformCardOrder,
  PlatformCardProduct,
  PlatformDeliveryZone,
  PlatformNotification,
  PlatformOrganization,
  PlatformPayment,
  PlatformStatistics,
  PlatformSubscription,
  PlatformUser,
  StockMovement,
} from '@/types/admin';
import type { Page } from '@/types/common';
import type { AdminService } from './admin-service';

const PAGE_SIZE = 20;

/** Filtres vides retirés ; pagination par défaut de l'administration. */
function params(filters: Record<string, string | number | undefined>) {
  const entries = Object.entries(filters).filter(
    ([, value]) => value !== undefined && value !== '',
  );
  return { size: PAGE_SIZE, ...Object.fromEntries(entries) };
}

const withReason = (reason: string | undefined) => (reason ? { reason } : undefined);

async function get<T>(url: string, query?: Record<string, string | number | undefined>) {
  const { data } = await httpClient.get<T>(url, query ? { params: params(query) } : undefined);
  return data;
}

async function post<T>(url: string, body?: unknown) {
  const { data } = await httpClient.post<T>(url, body);
  return data;
}

async function put<T>(url: string, body: unknown) {
  const { data } = await httpClient.put<T>(url, body);
  return data;
}

export const adminApi: AdminService = {
  statistics: () => get<PlatformStatistics>(endpoints.platform.statistics),

  users: (filters) => get<Page<PlatformUser>>(endpoints.platform.users, filters),
  user: (userId) => get<PlatformUser>(endpoints.platform.user(userId)),
  userAction: (userId, action, reason) =>
    post<PlatformUser>(endpoints.platform.userAction(userId, action), withReason(reason)),
  changeRole: (userId, platformRole, reason) =>
    put<PlatformUser>(endpoints.platform.userRole(userId), { platformRole, reason }),

  cards: (filters) => get<Page<PlatformCard>>(endpoints.platform.cards, filters),
  cardAction: (cardId, action, reason) =>
    post<PlatformCard>(endpoints.platform.cardAction(cardId, action), withReason(reason)),

  organizations: (filters) =>
    get<Page<PlatformOrganization>>(endpoints.platform.organizations, filters),
  organizationAction: (orgId, action, reason) =>
    post<PlatformOrganization>(
      endpoints.platform.organizationAction(orgId, action),
      withReason(reason),
    ),

  subscriptions: (filters) =>
    get<Page<PlatformSubscription>>(endpoints.platform.subscriptions, filters),

  payments: (filters) => get<Page<PlatformPayment>>(endpoints.platform.payments, filters),
  confirmPayment: (paymentId, providerReference) =>
    post<PlatformPayment>(
      endpoints.platform.paymentAction(paymentId, 'confirm'),
      providerReference ? { providerReference } : undefined,
    ),
  refundPayment: (paymentId, input) =>
    post<PlatformPayment>(endpoints.platform.paymentAction(paymentId, 'refund'), input),
  cancelPayment: (paymentId) =>
    post<PlatformPayment>(endpoints.platform.paymentAction(paymentId, 'cancel')),

  orders: (filters) => get<Page<PlatformCardOrder>>(endpoints.platform.cardOrders, filters),
  order: (orderId) => get<PlatformCardOrder>(endpoints.platform.cardOrder(orderId)),
  confirmOrderPayment: (orderId, providerReference) =>
    post<PlatformCardOrder>(
      endpoints.platform.cardOrderAction(orderId, 'confirm-payment'),
      providerReference ? { providerReference } : undefined,
    ),
  cancelOrder: (orderId, reason) =>
    post<PlatformCardOrder>(
      endpoints.platform.cardOrderAction(orderId, 'cancel'),
      withReason(reason),
    ),
  refundOrder: (orderId, input) =>
    post<PlatformCardOrder>(endpoints.platform.cardOrderAction(orderId, 'refund'), input),
  advanceOrder: (orderId, input) =>
    post<PlatformCardOrder>(endpoints.platform.cardOrderAction(orderId, 'status'), input),

  products: () => get<PlatformCardProduct[]>(endpoints.platform.cardProducts),
  updateProduct: (code, settings) =>
    put<PlatformCardProduct>(endpoints.platform.cardProduct(code), settings),
  stockMovements: (code, query) =>
    get<Page<StockMovement>>(endpoints.platform.stockMovements(code), query),
  recordStockMovement: (code, input) =>
    post<StockMovement>(endpoints.platform.stockMovements(code), input),

  deliveryZones: () => get<PlatformDeliveryZone[]>(endpoints.platform.deliveryZones),
  updateDeliveryZone: (code, settings) =>
    put<PlatformDeliveryZone>(endpoints.platform.deliveryZone(code), settings),

  notifications: (filters) =>
    get<Page<PlatformNotification>>(endpoints.platform.notifications, filters),
  retryNotification: (notificationId) =>
    post<PlatformNotification>(endpoints.platform.notificationRetry(notificationId)),

  auditEvents: (query) => get<Page<AuditEvent>>(endpoints.platform.auditEvents, query),
  verifyAudit: () => get<AuditVerification>(endpoints.platform.auditVerification),
};
