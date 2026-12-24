import type { CardProduct } from './pricing';

export type Fulfillment = 'DELIVERY' | 'PICKUP';
/** Statut effectif : une commande non réglée à son échéance est EXPIRED. */
export type CardOrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'IN_PRODUCTION'
  | 'SHIPPED'
  | 'READY_FOR_PICKUP'
  | 'DELIVERED'
  | 'CANCELED'
  | 'EXPIRED'
  | 'REFUNDED';

export type CardOrderItem = {
  productCode: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  amount: number;
  /** Carte numérique dont l'URL permanente est portée par les exemplaires. */
  digitalCardId: string;
  printedName?: string | undefined;
  printedTitle?: string | undefined;
};

export type CardOrderDelivery = {
  recipientName: string;
  recipientPhone: string;
  addressLine?: string | undefined;
  city?: string | undefined;
  countryCode?: string | undefined;
  notes?: string | undefined;
};

/** Exemplaire produit au paiement (GET /physical-cards). */
export type PhysicalCard = {
  id: string;
  serialNumber: string;
  material: CardProduct['material'];
  technology: CardProduct['technology'];
  digitalCardId: string;
  /** URL publique permanente portée par l'exemplaire (QR Code, puis NFC). */
  encodedUrl: string;
  status: 'PENDING_DELIVERY' | 'DELIVERED' | 'CANCELED';
  orderId: string;
  deliveredAt?: string | undefined;
  createdAt: string;
};

/** Commande de cartes (les listes ne renvoient que le résumé : sans lignes, suivi ni exemplaires). */
export type CardOrder = {
  id: string;
  /** Référence à rappeler lors du règlement (CMD-XXXXXXXX). */
  reference: string;
  status: CardOrderStatus;
  fulfillment: Fulfillment;
  deliveryZoneName?: string | undefined;
  delivery?: CardOrderDelivery | undefined;
  items?: CardOrderItem[] | undefined;
  itemsAmount: number;
  deliveryFee: number;
  totalAmount: number;
  /** Carte incluse dans une offre : offerte, réglée dès la commande. */
  included?: boolean | undefined;
  currency: string;
  /** Consignes de règlement, tant que la commande est en attente. */
  instructions?: string | undefined;
  expiresAt?: string | undefined;
  paidAt?: string | undefined;
  invoiceId?: string | undefined;
  invoiceNumber?: string | undefined;
  carrier?: string | undefined;
  trackingNumber?: string | undefined;
  shippedAt?: string | undefined;
  deliveredAt?: string | undefined;
  canceledAt?: string | undefined;
  history?: { status: CardOrderStatus; note?: string | undefined; changedAt: string }[] | undefined;
  physicalCards?: PhysicalCard[] | undefined;
  createdAt: string;
};

export type CardOrderInput = {
  items: {
    productCode: string;
    quantity: number;
    digitalCardId: string;
    printedName?: string | undefined;
    printedTitle?: string | undefined;
  }[];
  fulfillment: Fulfillment;
  deliveryZoneCode?: string | undefined;
  recipientName: string;
  recipientPhone: string;
  addressLine?: string | undefined;
  city?: string | undefined;
  countryCode?: string | undefined;
  deliveryNotes?: string | undefined;
};

/** Carte physique offerte par le paiement d'une offre, pas encore commandée. */
export type IncludedCard = {
  id: string;
  product: CardProduct;
  /** Offre qui l'inclut (Basic, Pro, Elite). */
  planName: string;
  grantedAt: string;
};

/** Commande d'une carte incluse : un exemplaire, livraison offerte, rien à régler. */
export type IncludedCardOrderInput = Omit<CardOrderInput, 'items'> & {
  digitalCardId: string;
  printedName?: string | undefined;
  printedTitle?: string | undefined;
};

export type ChipModel = 'NTAG213' | 'NTAG215' | 'NTAG216';

/** Puce NFC associée à une carte numérique. */
export type NfcChip = {
  id: string;
  /** Identifiant de la puce : il identifie, il n'autorise rien. */
  uid: string;
  model: ChipModel;
  manufacturer?: string | undefined;
  /** DEACTIVATED : perdue, volée ou endommagée ; REPLACED : remplacée par une autre puce. */
  status: 'ACTIVE' | 'DEACTIVATED' | 'REPLACED';
  digitalCardId?: string | undefined;
  physicalCardId?: string | undefined;
  /** URL écrite sur la puce. */
  ndefUrl?: string | undefined;
  associatedAt?: string | undefined;
  deactivatedAt?: string | undefined;
};

/** Session d'association : URL à écrire et jeton à usage unique (10 minutes). */
export type NfcSession = {
  id: string;
  token: string;
  purpose: 'ASSOCIATE' | 'REASSOCIATE' | 'REPLACE';
  digitalCardId?: string | undefined;
  physicalCardId?: string | undefined;
  ndefUrl: string;
  ndefMessageHex?: string | undefined;
  compatibleModels: { model: ChipModel; manufacturer: string; ndefCapacity: number }[];
  expiresAt: string;
};
