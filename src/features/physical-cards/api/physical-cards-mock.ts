import { env } from '@/config/env';
import { currentDemoAccountId } from '@/features/auth/api/auth-mock';
import { pricingMock } from '@/features/pricing/api/pricing-mock';
import { demoAccount, demoDelay, demoNow, saveDemoStore } from '@/mocks/demo-store';
import { ApiError } from '@/services/api/api-error';
import type { Page } from '@/types/common';
import type { CardOrder, NfcChip, NfcSession } from '@/types/physical-card';
import type { PhysicalCardsService } from './physical-cards-service';

/**
 * DÉMONSTRATION : reproduit les règles du backend (supports en stock, zone de livraison, adresse,
 * carte non archivée, consignes de règlement manuel). Une commande reste en attente : seule
 * l'administration confirme un règlement, puis les exemplaires sont produits.
 */
const DAY_MS = 86_400_000;
const PAYMENT_TTL_DAYS = 7;
const SESSION_TTL_MS = 10 * 60_000;

const rule = (code: string, message: string, status = 422) =>
  new ApiError(message, { status, code });

function account() {
  const accountId = currentDemoAccountId();
  if (!accountId) throw rule('UNAUTHORIZED', 'Votre session a expiré.', 401);
  return demoAccount(accountId);
}

const page = <T>(content: T[]): Page<T> => ({
  content: structuredClone(content),
  page: 0,
  size: content.length,
  totalElements: content.length,
  totalPages: content.length > 0 ? 1 : 0,
});

function code(prefix: string) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return `${prefix}-${Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => alphabet[byte % alphabet.length]).join('')}`;
}

function refresh(orders: CardOrder[]) {
  const now = demoNow();
  for (const order of orders) {
    if (order.status === 'PENDING_PAYMENT' && order.expiresAt && order.expiresAt < now) {
      order.status = 'EXPIRED';
      order.instructions = undefined;
    }
  }
}

/** Sessions d'association ouvertes (mémoire uniquement, comme leur jeton à usage unique). */
const sessions = new Map<string, NfcSession & { used: boolean }>();

export const physicalCardsMock: PhysicalCardsService = {
  async placeOrder(input) {
    await demoDelay();
    const data = account();
    const products = await pricingMock.cardProducts();
    const zones = await pricingMock.deliveryZones();

    let zoneName: string | undefined;
    let deliveryFee = 0;
    if (input.fulfillment === 'PICKUP') {
      if (input.deliveryZoneCode) {
        throw rule(
          'DELIVERY_ZONE_NOT_EXPECTED',
          'Une commande retirée au point ElysCard n’a pas de zone de livraison.',
        );
      }
    } else {
      if (!input.deliveryZoneCode) {
        throw rule('DELIVERY_ZONE_REQUIRED', 'La zone de livraison est requise.');
      }
      const zone = zones.find((item) => item.code === input.deliveryZoneCode);
      if (!zone) throw rule('DELIVERY_ZONE_NOT_AVAILABLE', 'Cette zone n’est pas desservie.');
      if (!input.addressLine) {
        throw rule('DELIVERY_ADDRESS_REQUIRED', 'L’adresse de livraison est requise.');
      }
      zoneName = zone.name;
      deliveryFee = zone.fee;
    }

    const items = input.items.map((item) => {
      const product = products.find((candidate) => candidate.code === item.productCode);
      if (!product) {
        throw rule(
          'CARD_PRODUCT_NOT_AVAILABLE',
          `Le support « ${item.productCode} » n’est pas proposé.`,
        );
      }
      if (!product.inStock)
        throw rule('OUT_OF_STOCK', `« ${product.name} » est en rupture de stock.`);
      const card = data.cards.find((candidate) => candidate.id === item.digitalCardId);
      if (!card) throw rule('CARD_NOT_FOUND', 'Carte introuvable.', 404);
      if (card.status === 'ARCHIVED') {
        throw rule('CARD_ARCHIVED', 'Une carte archivée ne peut pas être imprimée.');
      }
      return {
        ...item,
        productName: product.name,
        unitPrice: product.unitPrice,
        amount: product.unitPrice * item.quantity,
      };
    });

    const itemsAmount = items.reduce((sum, item) => sum + item.amount, 0);
    const totalAmount = itemsAmount + deliveryFee;
    const reference = code('CMD');
    const now = demoNow();
    const order: CardOrder = {
      id: crypto.randomUUID(),
      reference,
      status: 'PENDING_PAYMENT',
      fulfillment: input.fulfillment,
      deliveryZoneName: zoneName,
      delivery: {
        recipientName: input.recipientName,
        recipientPhone: input.recipientPhone,
        addressLine: input.addressLine,
        city: input.city,
        countryCode: input.countryCode,
        notes: input.deliveryNotes,
      },
      items,
      itemsAmount,
      deliveryFee,
      totalAmount,
      currency: 'XOF',
      instructions: `Réglez ${new Intl.NumberFormat('fr-FR').format(totalAmount)} XOF par virement ou mobile money en indiquant la référence ${reference}. Votre commande sera traitée dès réception du paiement.`,
      expiresAt: new Date(Date.now() + PAYMENT_TTL_DAYS * DAY_MS).toISOString(),
      history: [{ status: 'PENDING_PAYMENT', changedAt: now }],
      physicalCards: [],
      createdAt: now,
    };
    (data.cardOrders ??= []).unshift(order);
    saveDemoStore();
    return structuredClone(order);
  },

  async includedCards() {
    await demoDelay(250);
    return structuredClone((account().includedCards ?? []).filter((grant) => !grant.orderId)).map(
      ({ orderId: _orderId, ...grant }) => grant,
    );
  },

  async placeIncludedOrder(grantId, input) {
    const data = account();
    const grant = (data.includedCards ?? []).find((item) => item.id === grantId);
    if (!grant) throw rule('INCLUDED_CARD_NOT_FOUND', 'Carte incluse introuvable.', 404);
    if (grant.orderId) {
      throw rule('INCLUDED_CARD_ALREADY_ORDERED', 'Cette carte incluse a déjà été commandée.');
    }
    const { digitalCardId, printedName, printedTitle, ...delivery } = input;
    const placed = await physicalCardsMock.placeOrder({
      ...delivery,
      items: [
        { productCode: grant.product.code, quantity: 1, digitalCardId, printedName, printedTitle },
      ],
    });
    // Comme le backend : support et livraison offerts, réglée aussitôt.
    const order = (data.cardOrders ?? []).find((item) => item.id === placed.id)!;
    const now = demoNow();
    Object.assign(order, {
      items: (order.items ?? []).map((item) => ({ ...item, unitPrice: 0, amount: 0 })),
      itemsAmount: 0,
      deliveryFee: 0,
      totalAmount: 0,
      included: true,
      status: 'PAID',
      paidAt: now,
      instructions: undefined,
      history: [...(order.history ?? []), { status: 'PAID', changedAt: now }],
    } satisfies Partial<CardOrder>);
    grant.orderId = order.id;
    saveDemoStore();
    return structuredClone(order);
  },

  async orders() {
    await demoDelay(250);
    const orders = (account().cardOrders ??= []);
    refresh(orders);
    return page(orders);
  },

  async order(orderId) {
    await demoDelay(250);
    const orders = account().cardOrders ?? [];
    refresh(orders);
    const order = orders.find((item) => item.id === orderId);
    if (!order) throw rule('NOT_FOUND', 'Commande introuvable.', 404);
    return structuredClone(order);
  },

  async cancelOrder(orderId) {
    await demoDelay();
    const orders = account().cardOrders ?? [];
    refresh(orders);
    const order = orders.find((item) => item.id === orderId);
    if (!order) throw rule('NOT_FOUND', 'Commande introuvable.', 404);
    if (order.status !== 'PENDING_PAYMENT') {
      throw rule('ORDER_NOT_CANCELABLE', 'Cette commande est déjà réglée, annulée ou expirée.');
    }
    const now = demoNow();
    order.status = 'CANCELED';
    order.canceledAt = now;
    order.instructions = undefined;
    order.history = [...(order.history ?? []), { status: 'CANCELED', changedAt: now }];
    saveDemoStore();
    return structuredClone(order);
  },

  async physicalCards() {
    await demoDelay(250);
    return page(account().physicalCards ?? []);
  },

  async chips() {
    await demoDelay(250);
    return page(account().nfcChips ?? []);
  },

  async openNfcSession({ digitalCardId }) {
    await demoDelay();
    const card = account().cards.find((item) => item.id === digitalCardId);
    if (!card) throw rule('CARD_NOT_FOUND', 'Carte introuvable.', 404);
    if (card.status === 'ARCHIVED') {
      throw rule('CARD_ARCHIVED', 'Une carte archivée ne peut pas recevoir de puce.');
    }
    const ndefUrl = `${env.publicAppUrl}/p/${card.publicId}?src=nfc`;
    const session = {
      id: crypto.randomUUID(),
      token: crypto.randomUUID(),
      purpose: 'ASSOCIATE' as const,
      digitalCardId,
      ndefUrl,
      compatibleModels: [
        { model: 'NTAG213' as const, manufacturer: 'NXP', ndefCapacity: 144 },
        { model: 'NTAG215' as const, manufacturer: 'NXP', ndefCapacity: 504 },
        { model: 'NTAG216' as const, manufacturer: 'NXP', ndefCapacity: 888 },
      ],
      expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
      used: false,
    };
    sessions.set(session.id, session);
    const { used: _used, ...response } = session;
    return structuredClone(response);
  },

  async confirmNfcSession({ id, token }, { uid, model }) {
    await demoDelay();
    const session = sessions.get(id);
    if (!session || session.token !== token) {
      throw rule('NFC_SESSION_NOT_FOUND', 'Session introuvable ou jeton invalide.', 404);
    }
    if (session.used || session.expiresAt < demoNow()) {
      throw rule('NFC_SESSION_EXPIRED', 'Cette session a expiré : recommencez l’association.');
    }
    const data = account();
    const chips = (data.nfcChips ??= []);
    // Comme le backend : UID enregistré en hexadécimal majuscule, sans séparateur.
    const storedUid = uid.replace(/[^0-9a-f]/gi, '').toUpperCase();
    if (chips.some((chip) => chip.uid === storedUid && chip.status === 'ACTIVE')) {
      throw rule('NFC_CHIP_ALREADY_ASSOCIATED', 'Cette puce est déjà associée à une carte.', 409);
    }
    session.used = true;
    const chip: NfcChip = {
      id: crypto.randomUUID(),
      uid: storedUid,
      model,
      manufacturer: 'NXP',
      status: 'ACTIVE',
      digitalCardId: session.digitalCardId,
      ndefUrl: session.ndefUrl,
      associatedAt: demoNow(),
    };
    chips.unshift(chip);
    saveDemoStore();
    return structuredClone(chip);
  },

  async deactivateChip(chipId) {
    await demoDelay();
    const chip = (account().nfcChips ?? []).find((item) => item.id === chipId);
    if (!chip) throw rule('NOT_FOUND', 'Puce introuvable.', 404);
    if (chip.status !== 'ACTIVE') throw rule('NFC_CHIP_INACTIVE', 'Cette puce est déjà inactive.');
    chip.status = 'DEACTIVATED';
    chip.deactivatedAt = demoNow();
    saveDemoStore();
    return structuredClone(chip);
  },
};
