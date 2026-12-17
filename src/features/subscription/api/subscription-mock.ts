import { currentDemoAccountId } from '@/features/auth/api/auth-mock';
import { demoPlans } from '@/features/pricing/api/pricing-mock';
import { demoAccount, demoDelay, demoNow, saveDemoStore } from '@/mocks/demo-store';
import { ApiError } from '@/services/api/api-error';
import type { Plan } from '@/types/pricing';
import type { Payment, Subscription } from '@/types/subscription';
import type { SubscriptionService } from './subscription-service';

/**
 * DÉMONSTRATION : reproduit les règles du backend (essai unique, commande remplaçant la précédente,
 * consignes de règlement manuel). Aucun paiement ne peut être confirmé ici : en production, c'est
 * l'administration qui confirme le règlement, puis la facture est émise.
 */
const DAY_MS = 86_400_000;
const PAYMENT_TTL_DAYS = 7;

const rule = (code: string, message: string, status = 422) =>
  new ApiError(message, { status, code });

function account() {
  const accountId = currentDemoAccountId();
  if (!accountId) throw rule('UNAUTHORIZED', 'Votre session a expiré.', 401);
  return demoAccount(accountId);
}

function plan(code: string): Plan {
  const found = demoPlans.find((item) => item.code === code && item.scope === 'PERSONAL');
  if (!found) throw rule('NOT_FOUND', 'Offre introuvable.', 404);
  return found;
}

/** Commandes en attente dont l'échéance est passée : expirées, comme le backend les présente. */
function refreshPayments(payments: Payment[]) {
  const now = demoNow();
  for (const payment of payments) {
    if (payment.status === 'PENDING' && payment.expiresAt && payment.expiresAt < now) {
      payment.status = 'EXPIRED';
    }
  }
}

function overview(): Subscription {
  const data = account();
  const payments = (data.payments ??= []);
  refreshPayments(payments);
  // Un essai prend fin à l'échéance, sans délai de grâce : l'offre gratuite s'applique ensuite.
  if (data.subscription && data.subscription.periodEnd < demoNow()) delete data.subscription;
  saveDemoStore();
  const current = data.subscription;
  const active = plan(current?.planCode ?? 'FREE');
  return structuredClone({
    plan: active,
    status: current ? 'ACTIVE' : undefined,
    trial: current?.trial,
    billingPeriod: current?.billingPeriod,
    currentPeriodStart: current?.periodStart,
    currentPeriodEnd: current?.periodEnd,
    cancelAtPeriodEnd: current?.cancelAtPeriodEnd,
    accessEnd: current?.periodEnd,
    limits: {
      maxProfiles: active.maxProfiles,
      maxCards: active.maxCards,
      premiumTemplates: active.premiumTemplates,
      analyticsHistoryDays: active.analyticsHistoryDays,
    },
    usage: { profiles: data.profiles.length, cards: data.cards.length },
    pendingPayment: payments.find((payment) => payment.status === 'PENDING'),
  } satisfies Subscription);
}

function reference() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return `KC-${Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => alphabet[byte % alphabet.length]).join('')}`;
}

const amountText = (amount: number) => new Intl.NumberFormat('fr-FR').format(amount);

export const subscriptionMock: SubscriptionService = {
  async get() {
    await demoDelay();
    return overview();
  },

  async startTrial(planCode) {
    await demoDelay();
    const data = account();
    const target = plan(planCode);
    if (!target.trialDays) throw rule('TRIAL_NOT_AVAILABLE', 'Cette offre ne propose pas d’essai.');
    if (data.trialUsed || data.subscription) {
      throw rule(
        'TRIAL_ALREADY_USED',
        'L’essai gratuit n’est proposé qu’une fois, avant tout abonnement.',
      );
    }
    const start = new Date();
    data.subscription = {
      planCode,
      trial: true,
      periodStart: start.toISOString(),
      periodEnd: new Date(start.getTime() + target.trialDays * DAY_MS).toISOString(),
      cancelAtPeriodEnd: false,
    };
    data.trialUsed = true;
    saveDemoStore();
    return overview();
  },

  async checkout(planCode, billingPeriod) {
    await demoDelay();
    const data = account();
    const target = plan(planCode);
    if (target.quoteOnly) {
      throw rule('PLAN_ON_QUOTE', 'Cette offre est proposée sur devis : contactez KayConect.');
    }
    const price = billingPeriod === 'YEARLY' ? target.yearlyPrice : target.monthlyPrice;
    if (target.free || price === undefined) {
      throw rule('PLAN_NOT_PURCHASABLE', 'Cette offre ne peut pas être commandée.');
    }
    const payments = (data.payments ??= []);
    // Une nouvelle commande remplace celle encore en attente.
    for (const payment of payments) if (payment.status === 'PENDING') payment.status = 'CANCELED';
    const current = data.subscription && !data.subscription.trial ? data.subscription : undefined;
    const ref = reference();
    const created: Payment = {
      id: crypto.randomUUID(),
      reference: ref,
      planCode,
      planName: target.name,
      billingPeriod,
      seats: 1,
      kind: !current
        ? 'NEW'
        : current.planCode === planCode && current.billingPeriod === billingPeriod
          ? 'RENEWAL'
          : 'CHANGE',
      price,
      credit: 0,
      amount: price,
      currency: target.currency,
      status: 'PENDING',
      provider: 'MANUAL',
      instructions: `Réglez ${amountText(price)} ${target.currency} par virement ou mobile money en indiquant la référence ${ref}. Votre commande sera traitée dès réception du paiement.`,
      expiresAt: new Date(Date.now() + PAYMENT_TTL_DAYS * DAY_MS).toISOString(),
      createdAt: demoNow(),
    };
    payments.unshift(created);
    saveDemoStore();
    return structuredClone(created);
  },

  async cancelPayment(paymentId) {
    await demoDelay();
    const payment = (account().payments ?? []).find((item) => item.id === paymentId);
    if (!payment) throw rule('NOT_FOUND', 'Commande introuvable.', 404);
    if (payment.status !== 'PENDING') {
      throw rule('PAYMENT_NOT_PENDING', 'Cette commande est déjà réglée, annulée ou expirée.');
    }
    payment.status = 'CANCELED';
    saveDemoStore();
    return structuredClone(payment);
  },

  async cancel() {
    await demoDelay();
    const current = account().subscription;
    if (!current || current.trial)
      throw rule('SUBSCRIPTION_NOT_ACTIVE', 'Aucun abonnement en cours.');
    current.cancelAtPeriodEnd = true;
    saveDemoStore();
    return overview();
  },

  async resume() {
    await demoDelay();
    const current = account().subscription;
    if (!current || current.trial)
      throw rule('SUBSCRIPTION_NOT_ACTIVE', 'Aucun abonnement en cours.');
    current.cancelAtPeriodEnd = false;
    saveDemoStore();
    return overview();
  },

  async payments() {
    await demoDelay();
    const payments = (account().payments ??= []);
    refreshPayments(payments);
    return {
      content: structuredClone(payments),
      page: 0,
      size: 50,
      totalElements: payments.length,
      totalPages: 1,
    };
  },

  // Aucune facture en démonstration : elles sont émises au paiement, confirmé par l'administration.
  async invoices() {
    await demoDelay();
    return { content: [], page: 0, size: 50, totalElements: 0, totalPages: 0 };
  },

  async invoicePdf() {
    throw rule('NOT_FOUND', 'Facture introuvable.', 404);
  },
};
