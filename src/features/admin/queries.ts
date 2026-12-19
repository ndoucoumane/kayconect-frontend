import { keepPreviousData, queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import type { PageQuery } from '@/types/admin';
import { adminService } from './api';
import type {
  CardFilters,
  NotificationFilters,
  OrderFilters,
  OrganizationFilters,
  PaymentFilters,
  SubscriptionFilters,
  UserFilters,
} from './api/admin-service';

export const adminKeys = {
  all: ['admin'] as const,
  statistics: ['admin', 'statistics'] as const,
  users: (filters: UserFilters) => ['admin', 'users', filters] as const,
  user: (userId: string) => ['admin', 'user', userId] as const,
  cards: (filters: CardFilters) => ['admin', 'cards', filters] as const,
  organizations: (filters: OrganizationFilters) => ['admin', 'organizations', filters] as const,
  subscriptions: (filters: SubscriptionFilters) => ['admin', 'subscriptions', filters] as const,
  payments: (filters: PaymentFilters) => ['admin', 'payments', filters] as const,
  orders: (filters: OrderFilters) => ['admin', 'orders', filters] as const,
  order: (orderId: string) => ['admin', 'order', orderId] as const,
  products: ['admin', 'products'] as const,
  movements: (code: string, query: PageQuery) => ['admin', 'movements', code, query] as const,
  zones: ['admin', 'zones'] as const,
  notifications: (filters: NotificationFilters) => ['admin', 'notifications', filters] as const,
  audit: (query: PageQuery) => ['admin', 'audit', query] as const,
  auditVerification: ['admin', 'audit-verification'] as const,
};

// Listes paginées : la page précédente reste affichée pendant le chargement de la suivante.
const paged = { placeholderData: keepPreviousData };

export const statisticsQuery = () =>
  queryOptions({ queryKey: adminKeys.statistics, queryFn: () => adminService.statistics() });

export const usersQuery = (filters: UserFilters) =>
  queryOptions({
    queryKey: adminKeys.users(filters),
    queryFn: () => adminService.users(filters),
    ...paged,
  });

export const userQuery = (userId: string) =>
  queryOptions({ queryKey: adminKeys.user(userId), queryFn: () => adminService.user(userId) });

export const cardsQuery = (filters: CardFilters) =>
  queryOptions({
    queryKey: adminKeys.cards(filters),
    queryFn: () => adminService.cards(filters),
    ...paged,
  });

export const organizationsQuery = (filters: OrganizationFilters) =>
  queryOptions({
    queryKey: adminKeys.organizations(filters),
    queryFn: () => adminService.organizations(filters),
    ...paged,
  });

export const subscriptionsQuery = (filters: SubscriptionFilters) =>
  queryOptions({
    queryKey: adminKeys.subscriptions(filters),
    queryFn: () => adminService.subscriptions(filters),
    ...paged,
  });

export const paymentsQuery = (filters: PaymentFilters) =>
  queryOptions({
    queryKey: adminKeys.payments(filters),
    queryFn: () => adminService.payments(filters),
    ...paged,
  });

export const ordersQuery = (filters: OrderFilters) =>
  queryOptions({
    queryKey: adminKeys.orders(filters),
    queryFn: () => adminService.orders(filters),
    ...paged,
  });

export const orderQuery = (orderId: string) =>
  queryOptions({ queryKey: adminKeys.order(orderId), queryFn: () => adminService.order(orderId) });

export const productsQuery = () =>
  queryOptions({ queryKey: adminKeys.products, queryFn: () => adminService.products() });

export const stockMovementsQuery = (code: string, query: PageQuery) =>
  queryOptions({
    queryKey: adminKeys.movements(code, query),
    queryFn: () => adminService.stockMovements(code, query),
    ...paged,
  });

export const deliveryZonesQuery = () =>
  queryOptions({ queryKey: adminKeys.zones, queryFn: () => adminService.deliveryZones() });

export const notificationsQuery = (filters: NotificationFilters) =>
  queryOptions({
    queryKey: adminKeys.notifications(filters),
    queryFn: () => adminService.notifications(filters),
    ...paged,
  });

export const auditEventsQuery = (query: PageQuery) =>
  queryOptions({
    queryKey: adminKeys.audit(query),
    queryFn: () => adminService.auditEvents(query),
    ...paged,
  });

export const auditVerificationQuery = () =>
  queryOptions({
    queryKey: adminKeys.auditVerification,
    queryFn: () => adminService.verifyAudit(),
    enabled: false,
  });

/**
 * Action d'administration : toutes les données sont rechargées ensuite (une commande réglée
 * change aussi le stock, les statistiques et le journal ; une carte suspendue, l'espace client).
 */
export function useAdminAction<TInput, TResult>(action: (input: TInput) => Promise<TResult>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
