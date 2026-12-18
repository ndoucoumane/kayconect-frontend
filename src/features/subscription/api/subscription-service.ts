import type { Page } from '@/types/common';
import type { BillingPeriod, Invoice, Payment, Subscription } from '@/types/subscription';

/** Abonnement du compte connecté, ou d'une de ses organisations : commandes et factures. */
export type SubscriptionService = {
  get(): Promise<Subscription>;
  /** Essai gratuit, une seule fois et avant tout abonnement (422 sinon). */
  startTrial(planCode: string, seats?: number): Promise<Subscription>;
  /** Commande : renvoie la référence et les consignes de règlement ; remplace une commande en attente. */
  /** `seats` : offre facturée par collaborateur (Business). */
  checkout(planCode: string, billingPeriod: BillingPeriod, seats?: number): Promise<Payment>;
  cancelPayment(paymentId: string): Promise<Payment>;
  /** Résiliation à l'échéance : l'offre reste active jusqu'à la fin de la période payée. */
  cancel(): Promise<Subscription>;
  resume(): Promise<Subscription>;
  payments(): Promise<Page<Payment>>;
  invoices(): Promise<Page<Invoice>>;
  invoicePdf(invoice: Pick<Invoice, 'id' | 'number'>): Promise<{ blob: Blob; filename: string }>;
};
