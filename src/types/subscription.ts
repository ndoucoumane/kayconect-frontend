import type { Plan } from './pricing';

export type BillingPeriod = 'MONTHLY' | 'YEARLY';
/** Absent sur l'offre gratuite. ACTIVE : période payée ; PAST_DUE : délai de grâce ; EXPIRED : terminé. */
export type SubscriptionStatus = 'ACTIVE' | 'PAST_DUE' | 'EXPIRED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'CANCELED' | 'EXPIRED' | 'REFUNDED';
/** NEW : nouvelle période ; RENEWAL : prolongation ; CHANGE : changement d'offre, avec déduction. */
export type PaymentKind = 'NEW' | 'RENEWAL' | 'CHANGE';

/** Commande d'un abonnement et son règlement (PaymentResponse). Montants en unités de la devise. */
export type Payment = {
  id: string;
  /** Référence à rappeler lors du règlement. */
  reference: string;
  planCode: string;
  planName: string;
  billingPeriod: BillingPeriod;
  seats: number;
  kind: PaymentKind;
  price: number;
  /** Déduction pour le temps restant sur l'abonnement remplacé. */
  credit: number;
  amount: number;
  currency: string;
  status: PaymentStatus;
  provider?: string | undefined;
  /** Consignes de règlement. */
  instructions?: string | undefined;
  expiresAt?: string | undefined;
  paidAt?: string | undefined;
  periodStart?: string | undefined;
  periodEnd?: string | undefined;
  /** Facture émise au paiement. */
  invoiceId?: string | undefined;
  refundedAt?: string | undefined;
  creditNoteId?: string | undefined;
  createdAt: string;
};

/** Offre en vigueur du compte (GET /subscriptions/me). */
export type Subscription = {
  plan: Plan;
  status?: SubscriptionStatus | undefined;
  /** Essai gratuit en cours (prend fin à l'échéance, sans délai de grâce). */
  trial?: boolean | undefined;
  billingPeriod?: BillingPeriod | undefined;
  seats?: number | undefined;
  currentPeriodStart?: string | undefined;
  currentPeriodEnd?: string | undefined;
  /** Résiliée : prend fin à l'échéance. */
  cancelAtPeriodEnd?: boolean | undefined;
  /** Fin des droits : échéance, ou fin du délai de grâce. */
  accessEnd?: string | undefined;
  limits: {
    maxProfiles: number;
    maxCards: number;
    maxSeats?: number | undefined;
    premiumTemplates: boolean;
    analyticsHistoryDays?: number | undefined;
  };
  usage: { profiles: number; cards: number; seats?: number | undefined };
  /** Commande en attente de règlement. */
  pendingPayment?: Payment | undefined;
};

export type InvoiceParty = {
  name?: string | undefined;
  address?: string | undefined;
  taxId?: string | undefined;
  registrationNumber?: string | undefined;
  email?: string | undefined;
};

/** Facture ou avoir (GET /invoices). */
export type Invoice = {
  id: string;
  number: string;
  kind: 'INVOICE' | 'CREDIT_NOTE';
  issuedAt: string;
  currency: string;
  netAmount: number;
  taxLabel?: string | undefined;
  taxAmount: number;
  totalAmount: number;
  seller?: InvoiceParty | undefined;
  customer?: InvoiceParty | undefined;
};
