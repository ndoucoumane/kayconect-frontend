import { pricingMock } from '@/features/pricing/api/pricing-mock';
import { DEMO_ACCOUNT } from '@/mocks/demo-accounts';
import { DEMO_ACCOUNT_ID } from '@/mocks/demo-data';
import { demoAccount, demoDelay, demoNow, saveDemoStore } from '@/mocks/demo-store';
import { ApiError } from '@/services/api/api-error';
import type {
  AuditEvent,
  PlatformCardOrder,
  PlatformCardProduct,
  PlatformDeliveryZone,
  PlatformNotification,
  PlatformOrganization,
  PlatformSubscription,
  PlatformUser,
  StockMovement,
} from '@/types/admin';
import type { Page } from '@/types/common';
import type { CardOrderStatus } from '@/types/physical-card';
import type { AdminService } from './admin-service';

/**
 * DÉMONSTRATION : administration sur les données du compte de démonstration (cartes, commandes,
 * paiements), complétées de quelques comptes et organisations d'exemple. Les règles principales du
 * backend sont reproduites (transitions de commande, stock jamais négatif, pas d'action sur soi).
 */
const rule = (code: string, message: string, status = 422) =>
  new ApiError(message, { status, code });

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

function paginate<T>(items: T[], page = 0, size = 20): Page<T> {
  const start = page * size;
  return {
    content: structuredClone(items.slice(start, start + size)),
    page,
    size,
    totalElements: items.length,
    totalPages: Math.ceil(items.length / size),
  };
}

const matches = (query: string | undefined, ...values: (string | undefined)[]) =>
  !query || values.some((value) => value?.toLowerCase().includes(query.trim().toLowerCase()));

const users: PlatformUser[] = [
  {
    id: DEMO_ACCOUNT_ID,
    email: DEMO_ACCOUNT.email,
    firstName: DEMO_ACCOUNT.firstName,
    lastName: DEMO_ACCOUNT.lastName,
    phone: DEMO_ACCOUNT.phone,
    status: 'ACTIVE',
    platformRole: 'SUPER_ADMIN',
    createdAt: daysAgo(120),
    memberships: [],
  },
  {
    id: 'demo-user-moussa',
    email: 'moussa.fall@teranga-logistique.sn',
    firstName: 'Moussa',
    lastName: 'Fall',
    status: 'ACTIVE',
    platformRole: 'NONE',
    createdAt: daysAgo(64),
    memberships: [{ membershipId: 'demo-m-1', organizationId: 'demo-org-teranga', role: 'OWNER' }],
  },
  {
    id: 'demo-user-fatou',
    email: 'fatou.sarr@example.sn',
    firstName: 'Fatou',
    lastName: 'Sarr',
    status: 'PENDING_VERIFICATION',
    platformRole: 'NONE',
    createdAt: daysAgo(2),
    memberships: [],
  },
  {
    id: 'demo-user-ibrahima',
    email: 'ibrahima.ba@example.sn',
    firstName: 'Ibrahima',
    lastName: 'Ba',
    status: 'SUSPENDED',
    platformRole: 'NONE',
    createdAt: daysAgo(40),
    memberships: [],
  },
];

const organizations: PlatformOrganization[] = [
  {
    id: 'demo-org-teranga',
    name: 'Teranga Logistique',
    slug: 'teranga-logistique',
    legalName: 'Teranga Logistique SARL',
    email: 'contact@teranga-logistique.sn',
    city: 'Dakar',
    countryCode: 'SN',
    status: 'ACTIVE',
    usedSeats: 6,
    createdAt: daysAgo(64),
  },
];

const subscriptions: PlatformSubscription[] = [
  {
    id: 'demo-sub-teranga',
    organizationId: 'demo-org-teranga',
    planCode: 'BUSINESS',
    planName: 'Business',
    billingPeriod: 'YEARLY',
    seats: 6,
    trial: false,
    status: 'ACTIVE',
    currentPeriodStart: daysAgo(64),
    currentPeriodEnd: new Date(Date.now() + 301 * 86_400_000).toISOString(),
    cancelAtPeriodEnd: false,
    billingUserId: 'demo-user-moussa',
  },
];

/** Stock de la démonstration : les supports PVC sont disponibles, les autres en rupture. */
const stock: Record<string, number> = {
  PVC_QR: 40,
  PVC_NFC: 25,
  PREMIUM_QR: 0,
  PREMIUM_NFC: 0,
  METAL_NFC: 0,
};
const movements: Record<string, StockMovement[]> = {};
const productSettings: Record<string, Partial<PlatformCardProduct>> = {};
const zoneSettings: Record<string, Partial<PlatformDeliveryZone>> = {};

const notifications: PlatformNotification[] = [
  {
    id: 'demo-notification-1',
    channel: 'EMAIL',
    category: 'ACCOUNT',
    type: 'EMAIL_VERIFICATION',
    recipientUserId: 'demo-user-fatou',
    recipientAddress: 'fatou.sarr@example.sn',
    subject: 'ElysCard — Confirmez votre adresse email',
    sensitive: true,
    status: 'SENT',
    attempts: 1,
    sentAt: daysAgo(2),
    createdAt: daysAgo(2),
  },
  {
    id: 'demo-notification-2',
    channel: 'EMAIL',
    category: 'ORDER',
    type: 'ORDER_SHIPPED',
    recipientUserId: 'demo-user-moussa',
    recipientAddress: 'moussa.fall@teranga-logistique.sn',
    subject: 'ElysCard — Vos cartes sont en route',
    sensitive: false,
    status: 'ABANDONED',
    attempts: 5,
    lastError: 'Boîte de réception pleine (552).',
    createdAt: daysAgo(6),
  },
];

const auditEvents: AuditEvent[] = [];

function audit(action: string, targetType: string, targetId: string, details = {}) {
  const previous = auditEvents[0];
  auditEvents.unshift({
    sequence: (previous?.sequence ?? 0) + 1,
    id: crypto.randomUUID(),
    occurredAt: demoNow(),
    actorId: DEMO_ACCOUNT_ID,
    action,
    targetType,
    targetId,
    details,
    previousHash: previous?.hash,
    hash: crypto.randomUUID().replace(/-/g, ''),
  });
}

const data = () => demoAccount(DEMO_ACCOUNT_ID);

function findUser(userId: string) {
  const user = users.find((candidate) => candidate.id === userId);
  if (!user) throw rule('USER_NOT_FOUND', 'Utilisateur introuvable.', 404);
  return user;
}

function findOrder(orderId: string): PlatformCardOrder {
  const order = (data().cardOrders ?? []).find((candidate) => candidate.id === orderId);
  if (!order) throw rule('CARD_ORDER_NOT_FOUND', 'Commande introuvable.', 404);
  return order;
}

function changeOrder(order: PlatformCardOrder, status: CardOrderStatus, note?: string) {
  order.status = status;
  (order.history ??= []).push({ status, note, changedAt: demoNow() });
}

function move(code: string, kind: StockMovement['kind'], quantity: number, note?: string) {
  const after = (stock[code] ?? 0) + quantity;
  if (after < 0) throw rule('STOCK_NEGATIVE', 'Le stock ne peut pas devenir négatif.');
  stock[code] = after;
  const movement: StockMovement = {
    id: crypto.randomUUID(),
    kind,
    quantity,
    stockAfter: after,
    note,
    occurredAt: demoNow(),
  };
  (movements[code] ??= []).unshift(movement);
  return movement;
}

/** Transitions de l'atelier, comme le backend. */
const nextStatuses: Partial<Record<CardOrderStatus, CardOrderStatus[]>> = {
  PAID: ['IN_PRODUCTION'],
  IN_PRODUCTION: ['SHIPPED', 'READY_FOR_PICKUP'],
  SHIPPED: ['DELIVERED'],
  READY_FOR_PICKUP: ['DELIVERED'],
};

export const adminMock: AdminService = {
  async statistics() {
    await demoDelay();
    const cards = data().cards;
    const orders = data().cardOrders ?? [];
    const count = <T extends string>(values: T[]) =>
      values.reduce<Partial<Record<T, number>>>(
        (acc, value) => ({ ...acc, [value]: (acc[value] ?? 0) + 1 }),
        {},
      );
    const now = new Date();
    return {
      usersByStatus: count(users.map((user) => user.status)),
      activeSuperAdmins: users.filter(
        (user) => user.platformRole === 'SUPER_ADMIN' && user.status === 'ACTIVE',
      ).length,
      organizationsByStatus: count(organizations.map((org) => org.status)),
      cardsByStatus: count(cards.map((card) => card.status)),
      activePaidSubscriptionsByPlan: { BUSINESS: 1 },
      activeTrials: 0,
      revenueByMonth: Array.from({ length: 12 }, (_, index) => {
        const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + index, 1));
        return {
          month: month.toISOString().slice(0, 7),
          amount: index === 9 ? 150_000 : index === 11 ? 21_000 : 0,
        };
      }),
      cardOrdersByStatus: count(orders.map((order) => order.status)),
      activeNfcChips: (data().nfcChips ?? []).filter((chip) => chip.status === 'ACTIVE').length,
      scansLast30Days: 128,
      computedAt: demoNow(),
    };
  },

  async users(filters) {
    await demoDelay();
    const found = users.filter(
      (user) =>
        matches(filters.query, user.email, user.firstName, user.lastName) &&
        (!filters.status || user.status === filters.status) &&
        (!filters.platformRole || user.platformRole === filters.platformRole),
    );
    return paginate(
      found.map(({ memberships: _memberships, ...summary }) => summary),
      filters.page,
      filters.size,
    );
  },

  async user(userId) {
    await demoDelay();
    return structuredClone(findUser(userId));
  },

  async userAction(userId, action, reason) {
    await demoDelay();
    const user = findUser(userId);
    if (user.id === DEMO_ACCOUNT_ID) {
      throw rule('SELF_ADMINISTRATION', 'Vous ne pouvez pas agir sur votre propre compte.');
    }
    const allowed =
      (action === 'suspend' && user.status === 'ACTIVE') ||
      (action === 'reactivate' && (user.status === 'SUSPENDED' || user.status === 'DEACTIVATED')) ||
      (action === 'deactivate' && user.status !== 'DEACTIVATED');
    if (!allowed) throw rule('USER_STATUS_INCOMPATIBLE', 'Action impossible dans ce statut.');
    user.status =
      action === 'suspend' ? 'SUSPENDED' : action === 'deactivate' ? 'DEACTIVATED' : 'ACTIVE';
    audit(`USER_${action.toUpperCase()}`, 'USER', userId, reason ? { reason } : {});
    return structuredClone(user);
  },

  async changeRole(userId, platformRole, reason) {
    await demoDelay();
    const user = findUser(userId);
    if (user.id === DEMO_ACCOUNT_ID) {
      throw rule('SELF_ADMINISTRATION', 'Vous ne pouvez pas changer votre propre rôle.');
    }
    user.platformRole = platformRole;
    audit('PLATFORM_ROLE_CHANGED', 'USER', userId, { platformRole, ...(reason ? { reason } : {}) });
    return structuredClone(user);
  },

  async cards(filters) {
    await demoDelay();
    const found = data().cards.filter(
      (card) =>
        (!filters.query || card.publicId === filters.query || card.alias === filters.query) &&
        (!filters.status || card.status === filters.status),
    );
    return paginate(found, filters.page, filters.size);
  },

  async cardAction(cardId, action, reason) {
    await demoDelay();
    const card = data().cards.find((candidate) => candidate.id === cardId);
    if (!card) throw rule('CARD_NOT_FOUND', 'Carte introuvable.', 404);
    if (action === 'suspend') {
      if (card.status !== 'ACTIVE' && card.status !== 'SUSPENDED') {
        throw rule('CARD_NOT_PUBLISHED', 'Seule une carte publiée peut être suspendue.');
      }
      if (card.platformSuspendedAt) throw rule('CARD_ALREADY_SUSPENDED', 'Carte déjà suspendue.');
      card.status = 'SUSPENDED';
      card.platformSuspendedAt = demoNow();
    } else {
      if (!card.platformSuspendedAt) {
        throw rule('CARD_NOT_PLATFORM_SUSPENDED', 'Cette carte n’est pas suspendue par ElysCard.');
      }
      card.status = 'ACTIVE';
      card.platformSuspendedAt = undefined;
    }
    saveDemoStore();
    audit(`CARD_${action.toUpperCase()}`, 'CARD', cardId, reason ? { reason } : {});
    return structuredClone(card);
  },

  async organizations(filters) {
    await demoDelay();
    const found = organizations.filter(
      (org) =>
        matches(filters.query, org.name, org.legalName, org.slug) &&
        (!filters.status || org.status === filters.status),
    );
    return paginate(found, filters.page, filters.size);
  },

  async organizationAction(orgId, action, reason) {
    await demoDelay();
    const org = organizations.find((candidate) => candidate.id === orgId);
    if (!org) throw rule('ORGANIZATION_NOT_FOUND', 'Organisation introuvable.', 404);
    if (action === 'suspend' ? org.status !== 'ACTIVE' : org.status !== 'SUSPENDED') {
      throw rule('ORGANIZATION_STATUS_INCOMPATIBLE', 'Action impossible dans ce statut.');
    }
    org.status = action === 'suspend' ? 'SUSPENDED' : 'ACTIVE';
    audit(`ORGANIZATION_${action.toUpperCase()}`, 'ORGANIZATION', orgId, reason ? { reason } : {});
    return structuredClone(org);
  },

  async subscriptions(filters) {
    await demoDelay();
    const found = subscriptions.filter(
      (sub) =>
        (!filters.planCode || sub.planCode === filters.planCode) &&
        (!filters.status || sub.status === filters.status),
    );
    return paginate(found, filters.page, filters.size);
  },

  async payments(filters) {
    await demoDelay();
    const found = (data().payments ?? []).filter(
      (payment) =>
        (!filters.status || payment.status === filters.status) &&
        matches(filters.reference, payment.reference),
    );
    return paginate(found, filters.page, filters.size);
  },

  async confirmPayment(paymentId) {
    await demoDelay();
    const payment = (data().payments ?? []).find((candidate) => candidate.id === paymentId);
    if (!payment) throw rule('PAYMENT_NOT_FOUND', 'Paiement introuvable.', 404);
    if (payment.status !== 'PENDING') {
      throw rule('PAYMENT_NOT_PENDING', 'Ce paiement n’est plus en attente.');
    }
    payment.status = 'PAID';
    payment.paidAt = demoNow();
    payment.instructions = undefined;
    // Comme le backend : une offre qui inclut une carte l'accorde (hors renouvellement).
    const plan = (await pricingMock.plans()).find((item) => item.code === payment.planCode);
    const product = (await pricingMock.cardProducts()).find(
      (item) => item.code === plan?.includedCardProductCode,
    );
    if (product && payment.kind !== 'RENEWAL') {
      (data().includedCards ??= []).push({
        id: crypto.randomUUID(),
        product,
        planName: payment.planName,
        grantedAt: demoNow(),
      });
    }
    saveDemoStore();
    audit('PAYMENT_CONFIRMED', 'PAYMENT', paymentId);
    return structuredClone(payment);
  },

  async refundPayment(paymentId, input) {
    await demoDelay();
    const payment = (data().payments ?? []).find((candidate) => candidate.id === paymentId);
    if (!payment) throw rule('PAYMENT_NOT_FOUND', 'Paiement introuvable.', 404);
    if (payment.status !== 'PAID') throw rule('PAYMENT_NOT_PAID', 'Ce paiement n’est pas réglé.');
    payment.status = 'REFUNDED';
    payment.refundedAt = demoNow();
    saveDemoStore();
    audit('PAYMENT_REFUNDED', 'PAYMENT', paymentId, input.reason ? { reason: input.reason } : {});
    return structuredClone(payment);
  },

  async cancelPayment(paymentId) {
    await demoDelay();
    const payment = (data().payments ?? []).find((candidate) => candidate.id === paymentId);
    if (!payment) throw rule('PAYMENT_NOT_FOUND', 'Paiement introuvable.', 404);
    if (payment.status !== 'PENDING') {
      throw rule('PAYMENT_NOT_PENDING', 'Ce paiement n’est plus en attente.');
    }
    payment.status = 'CANCELED';
    payment.instructions = undefined;
    saveDemoStore();
    return structuredClone(payment);
  },

  async orders(filters) {
    await demoDelay();
    const found = (data().cardOrders ?? []).filter(
      (order) =>
        (!filters.status || order.status === filters.status) &&
        matches(filters.reference, order.reference),
    );
    return paginate(
      found.map(({ items: _items, history: _history, physicalCards: _cards, ...summary }) => ({
        ...summary,
        requestedBy: DEMO_ACCOUNT_ID,
      })),
      filters.page,
      filters.size,
    );
  },

  async order(orderId) {
    await demoDelay();
    return { ...structuredClone(findOrder(orderId)), requestedBy: DEMO_ACCOUNT_ID };
  },

  async confirmOrderPayment(orderId, providerReference) {
    await demoDelay();
    const order = findOrder(orderId);
    if (order.status !== 'PENDING_PAYMENT') {
      throw rule('ORDER_NOT_PENDING', 'Commande déjà réglée, annulée ou expirée.');
    }
    order.paidAt = demoNow();
    order.instructions = undefined;
    order.providerReference = providerReference;
    order.invoiceNumber = `FA-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    order.physicalCards = (order.items ?? []).flatMap((item) =>
      Array.from({ length: item.quantity }, (_, index) => ({
        id: crypto.randomUUID(),
        serialNumber: `KC-${order.reference.slice(4)}-${index + 1}`,
        material: item.productCode.startsWith('METAL')
          ? ('METAL' as const)
          : item.productCode.startsWith('PREMIUM')
            ? ('PREMIUM' as const)
            : ('PVC' as const),
        technology: item.productCode.endsWith('NFC') ? ('NFC' as const) : ('QR_ONLY' as const),
        digitalCardId: item.digitalCardId,
        encodedUrl: '',
        status: 'PENDING_DELIVERY' as const,
        orderId: order.id,
        createdAt: demoNow(),
      })),
    );
    data().physicalCards = [...(data().physicalCards ?? []), ...order.physicalCards];
    changeOrder(order, 'PAID');
    saveDemoStore();
    audit('CARD_ORDER_PAID', 'CARD_ORDER', orderId);
    return structuredClone(order);
  },

  async cancelOrder(orderId, reason) {
    await demoDelay();
    const order = findOrder(orderId);
    if (order.status !== 'PENDING_PAYMENT') {
      throw rule('ORDER_NOT_PENDING', 'Commande déjà réglée, annulée ou expirée.');
    }
    order.canceledAt = demoNow();
    order.instructions = undefined;
    changeOrder(order, 'CANCELED', reason);
    saveDemoStore();
    return structuredClone(order);
  },

  async refundOrder(orderId, input) {
    await demoDelay();
    const order = findOrder(orderId);
    if (order.status !== 'PAID') {
      throw rule('ORDER_NOT_REFUNDABLE', 'Seule une commande réglée, pas encore en fabrication.');
    }
    order.refundedAt = demoNow();
    changeOrder(order, 'REFUNDED', input.reason);
    saveDemoStore();
    return structuredClone(order);
  },

  async advanceOrder(orderId, input) {
    await demoDelay();
    const order = findOrder(orderId);
    if (!nextStatuses[order.status]?.includes(input.status)) {
      throw rule('INVALID_ORDER_TRANSITION', 'Étape impossible depuis le statut actuel.');
    }
    if (input.status === 'SHIPPED' && !input.carrier?.trim()) {
      throw rule('CARRIER_REQUIRED', 'Indiquez le transporteur.');
    }
    if (input.status === 'SHIPPED') {
      order.carrier = input.carrier;
      order.trackingNumber = input.trackingNumber;
      order.shippedAt = demoNow();
    }
    if (input.status === 'DELIVERED') order.deliveredAt = demoNow();
    changeOrder(order, input.status, input.note);
    saveDemoStore();
    return structuredClone(order);
  },

  async products() {
    await demoDelay();
    const catalogue = await pricingMock.cardProducts();
    return catalogue.map((product, index) => ({
      ...product,
      displayOrder: (index + 1) * 10,
      available: true,
      ...productSettings[product.code],
      stockQuantity: stock[product.code] ?? 0,
      inStock: (stock[product.code] ?? 0) > 0,
    }));
  },

  async updateProduct(code, settings) {
    await demoDelay();
    productSettings[code] = { ...settings };
    const updated = (await adminMock.products()).find((product) => product.code === code);
    if (!updated) throw rule('CARD_PRODUCT_NOT_FOUND', 'Support introuvable.', 404);
    return updated;
  },

  async stockMovements(code, query) {
    await demoDelay();
    return paginate(movements[code] ?? [], query.page, query.size);
  },

  async recordStockMovement(code, input) {
    await demoDelay();
    if (input.quantity === 0) throw rule('STOCK_QUANTITY_ZERO', 'Indiquez une quantité.');
    if (input.kind === 'RESTOCK' && input.quantity < 0) {
      throw rule('RESTOCK_NEGATIVE', 'Une entrée en stock est positive.');
    }
    const movement = move(code, input.kind, input.quantity, input.note);
    audit('STOCK_MOVEMENT', 'CARD_PRODUCT', code, { quantity: input.quantity });
    return structuredClone(movement);
  },

  async deliveryZones() {
    await demoDelay();
    const zones = await pricingMock.deliveryZones();
    return zones.map((zone, index) => ({
      ...zone,
      available: true,
      displayOrder: (index + 1) * 10,
      ...zoneSettings[zone.code],
    }));
  },

  async updateDeliveryZone(code, settings) {
    await demoDelay();
    zoneSettings[code] = { ...settings };
    const updated = (await adminMock.deliveryZones()).find((zone) => zone.code === code);
    if (!updated) throw rule('DELIVERY_ZONE_NOT_FOUND', 'Zone introuvable.', 404);
    return updated;
  },

  async notifications(filters) {
    await demoDelay();
    const found = notifications.filter((item) => !filters.status || item.status === filters.status);
    return paginate(found, filters.page, filters.size);
  },

  async retryNotification(notificationId) {
    await demoDelay();
    const notification = notifications.find((item) => item.id === notificationId);
    if (!notification) throw rule('NOTIFICATION_NOT_FOUND', 'Notification introuvable.', 404);
    if (notification.status !== 'ABANDONED') {
      throw rule('NOTIFICATION_NOT_ABANDONED', 'Seul un envoi abandonné peut être relancé.');
    }
    notification.status = 'PENDING';
    notification.attempts = 0;
    notification.lastError = undefined;
    return structuredClone(notification);
  },

  async auditEvents(query) {
    await demoDelay();
    return paginate(auditEvents, query.page, query.size);
  },

  async verifyAudit() {
    await demoDelay();
    return { checkedEntries: auditEvents.length, valid: true, lastHash: auditEvents[0]?.hash };
  },
};
