import { currentDemoAccountId } from '@/features/auth/api/auth-mock';
import { demoPlans } from '@/features/pricing/api/pricing-mock';
import {
  demoAccount,
  demoDelay,
  demoNow,
  demoOrganizations,
  saveDemoStore,
  type DemoSubscription,
} from '@/mocks/demo-store';
import { ApiError } from '@/services/api/api-error';
import type { Plan } from '@/types/pricing';
import type { Payment, Subscription } from '@/types/subscription';
import type { SubscriptionService } from './subscription-service';

/**
 * DÉMONSTRATION : reproduit les règles du backend (essai unique, commande remplaçant la précédente,
 * sièges des offres par collaborateur, consignes de règlement manuel). Aucun paiement ne peut être
 * confirmé ici : en production, c'est l'administration qui confirme le règlement.
 */
const DAY_MS = 86_400_000;
const PAYMENT_TTL_DAYS = 7;

const rule = (code: string, message: string, status = 422) =>
  new ApiError(message, { status, code });

/** Titulaire de l'abonnement : le compte connecté, ou une organisation dont il est propriétaire. */
type Holder = {
  scope: Plan['scope'];
  subscription?: DemoSubscription | undefined;
  trialUsed?: boolean | undefined;
  payments?: Payment[] | undefined;
  usage: () => { profiles: number; cards: number; seats?: number | undefined };
};

function holderFor(organizationId?: string): Holder {
  const accountId = currentDemoAccountId();
  if (!accountId) throw rule('UNAUTHORIZED', 'Votre session a expiré.', 401);
  if (!organizationId) {
    const data = demoAccount(accountId);
    return Object.assign(data, {
      scope: 'PERSONAL' as const,
      usage: () => ({ profiles: data.profiles.length, cards: data.cards.length }),
    });
  }
  const org = demoOrganizations()[organizationId];
  const member = org?.members.find((item) => item.accountId === accountId);
  if (!org || !member) throw rule('NOT_FOUND', 'Organisation introuvable.', 404);
  if (member.role !== 'ORGANIZATION_OWNER') {
    throw rule('FORBIDDEN', 'Seuls les propriétaires gèrent l’abonnement.', 403);
  }
  return Object.assign(org, {
    scope: 'ORGANIZATION' as const,
    usage: () => ({
      profiles: org.profiles.length,
      cards: org.cards.length,
      seats:
        org.members.length +
        org.invitations.filter((invitation) => invitation.status === 'PENDING').length,
    }),
  });
}

function plan(code: string, scope: Plan['scope']): Plan {
  const found = demoPlans.find((item) => item.code === code && item.scope === scope);
  if (!found) throw rule('NOT_FOUND', 'Offre introuvable.', 404);
  return found;
}

const freePlan = (scope: Plan['scope']) =>
  demoPlans.find((item) => item.scope === scope && item.free)!;

/** Commandes en attente dont l'échéance est passée : expirées, comme le backend les présente. */
function refreshPayments(payments: Payment[]) {
  const now = demoNow();
  for (const payment of payments) {
    if (payment.status === 'PENDING' && payment.expiresAt && payment.expiresAt < now) {
      payment.status = 'EXPIRED';
    }
  }
}

function overview(holder: Holder): Subscription {
  const payments = (holder.payments ??= []);
  refreshPayments(payments);
  // Un essai prend fin à l'échéance, sans délai de grâce : l'offre gratuite s'applique ensuite.
  if (holder.subscription && holder.subscription.periodEnd < demoNow()) {
    holder.subscription = undefined;
  }
  saveDemoStore();
  const current = holder.subscription;
  const active = current ? plan(current.planCode, holder.scope) : freePlan(holder.scope);
  const seats = current?.seats;
  return structuredClone({
    plan: active,
    status: current ? 'ACTIVE' : undefined,
    trial: current?.trial,
    billingPeriod: current?.billingPeriod,
    seats,
    currentPeriodStart: current?.periodStart,
    currentPeriodEnd: current?.periodEnd,
    cancelAtPeriodEnd: current?.cancelAtPeriodEnd,
    accessEnd: current?.periodEnd,
    limits: {
      // Offre par collaborateur : profils et cartes par siège.
      maxProfiles: active.maxProfiles * (active.perSeat ? (seats ?? 1) : 1),
      maxCards: active.maxCards * (active.perSeat ? (seats ?? 1) : 1),
      maxSeats: active.perSeat ? seats : active.maxSeats,
      premiumTemplates: active.premiumTemplates,
      analyticsHistoryDays: active.analyticsHistoryDays,
    },
    usage: holder.usage(),
    pendingPayment: payments.find((payment) => payment.status === 'PENDING'),
  } satisfies Subscription);
}

function checkSeats(holder: Holder, target: Plan, seats: number | undefined) {
  if (!target.perSeat) {
    if (seats !== undefined) {
      throw rule('SEATS_NOT_APPLICABLE', 'Cette offre n’est pas facturée par siège.');
    }
    return 1;
  }
  if (!seats) throw rule('SEATS_REQUIRED', 'Indiquez le nombre de sièges.');
  const used = holder.usage().seats ?? 0;
  if (seats < used) {
    throw rule(
      'SEATS_BELOW_USAGE',
      `L’organisation occupe déjà ${used} sièges (membres et invitations en attente).`,
    );
  }
  return seats;
}

function reference() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return `KC-${Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => alphabet[byte % alphabet.length]).join('')}`;
}

const amountText = (amount: number) => new Intl.NumberFormat('fr-FR').format(amount);

/** Abonnement de démonstration du compte connecté, ou d'une de ses organisations. */
export function subscriptionMockFor(organizationId?: string): SubscriptionService {
  return {
    async get() {
      await demoDelay();
      return overview(holderFor(organizationId));
    },

    async startTrial(planCode, seats) {
      await demoDelay();
      const holder = holderFor(organizationId);
      const target = plan(planCode, holder.scope);
      if (!target.trialDays)
        throw rule('TRIAL_NOT_AVAILABLE', 'Cette offre ne propose pas d’essai.');
      if (holder.trialUsed || holder.subscription) {
        throw rule(
          'TRIAL_ALREADY_USED',
          'L’essai gratuit n’est proposé qu’une fois, avant tout abonnement.',
        );
      }
      const trialSeats = target.perSeat ? checkSeats(holder, target, seats) : undefined;
      const start = new Date();
      holder.subscription = {
        planCode,
        trial: true,
        seats: trialSeats,
        periodStart: start.toISOString(),
        periodEnd: new Date(start.getTime() + target.trialDays * DAY_MS).toISOString(),
        cancelAtPeriodEnd: false,
      };
      holder.trialUsed = true;
      saveDemoStore();
      return overview(holder);
    },

    async checkout(planCode, billingPeriod, seats) {
      await demoDelay();
      const holder = holderFor(organizationId);
      const target = plan(planCode, holder.scope);
      if (target.quoteOnly) {
        throw rule('PLAN_ON_QUOTE', 'Cette offre est proposée sur devis : contactez KayConnect.');
      }
      const unitPrice = billingPeriod === 'YEARLY' ? target.yearlyPrice : target.monthlyPrice;
      if (target.free || unitPrice === undefined) {
        throw rule('PLAN_NOT_PURCHASABLE', 'Cette offre ne peut pas être commandée.');
      }
      const quantity = checkSeats(holder, target, seats);
      const price = unitPrice * quantity;
      const payments = (holder.payments ??= []);
      // Une nouvelle commande remplace celle encore en attente.
      for (const payment of payments) if (payment.status === 'PENDING') payment.status = 'CANCELED';
      const current =
        holder.subscription && !holder.subscription.trial ? holder.subscription : undefined;
      const ref = reference();
      const created: Payment = {
        id: crypto.randomUUID(),
        reference: ref,
        planCode,
        planName: target.name,
        billingPeriod,
        seats: quantity,
        kind: !current
          ? 'NEW'
          : current.planCode === planCode &&
              current.billingPeriod === billingPeriod &&
              (current.seats ?? 1) === quantity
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
      const payment = (holderFor(organizationId).payments ?? []).find(
        (item) => item.id === paymentId,
      );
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
      const holder = holderFor(organizationId);
      if (!holder.subscription || holder.subscription.trial) {
        throw rule('SUBSCRIPTION_NOT_ACTIVE', 'Aucun abonnement en cours.');
      }
      holder.subscription.cancelAtPeriodEnd = true;
      saveDemoStore();
      return overview(holder);
    },

    async resume() {
      await demoDelay();
      const holder = holderFor(organizationId);
      if (!holder.subscription || holder.subscription.trial) {
        throw rule('SUBSCRIPTION_NOT_ACTIVE', 'Aucun abonnement en cours.');
      }
      holder.subscription.cancelAtPeriodEnd = false;
      saveDemoStore();
      return overview(holder);
    },

    async payments() {
      await demoDelay();
      const payments = (holderFor(organizationId).payments ??= []);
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
}

export const subscriptionMock = subscriptionMockFor();
