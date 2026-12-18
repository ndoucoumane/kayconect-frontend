import { PROBLEM_JSON } from '@/services/api/api-error';
import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { Page } from '@/types/common';
import type { Invoice, Payment, Subscription } from '@/types/subscription';
import type { SubscriptionService } from './subscription-service';

/**
 * Abonnement personnel (`/subscriptions/me`) ou d'une organisation
 * (`/organizations/{id}/subscription`, factures filtrées par organisation).
 */
export function subscriptionApiFor(organizationId?: string): SubscriptionService {
  const base = organizationId
    ? endpoints.organizations.subscription(organizationId)
    : endpoints.subscription.me;
  const scope = organizationId ? { organizationId } : {};
  return {
    async get() {
      const { data } = await httpClient.get<Subscription>(base);
      return data;
    },

    async startTrial(planCode, seats) {
      const { data } = await httpClient.post<Subscription>(`${base}/trial`, { planCode, seats });
      return data;
    },

    async checkout(planCode, billingPeriod, seats) {
      const { data } = await httpClient.post<Payment>(`${base}/checkout`, {
        planCode,
        billingPeriod,
        seats,
      });
      return data;
    },

    async cancelPayment(paymentId) {
      const { data } = await httpClient.post<Payment>(
        `${base}/payments/${encodeURIComponent(paymentId)}/cancel`,
      );
      return data;
    },

    async cancel() {
      const { data } = await httpClient.post<Subscription>(`${base}/cancel`);
      return data;
    },

    async resume() {
      const { data } = await httpClient.post<Subscription>(`${base}/resume`);
      return data;
    },

    async payments() {
      const { data } = await httpClient.get<Page<Payment>>(`${base}/payments`, {
        params: { size: 50 },
      });
      return data;
    },

    async invoices() {
      const { data } = await httpClient.get<Page<Invoice>>(endpoints.invoices.list, {
        params: { size: 50, ...scope },
      });
      return data;
    },

    async invoicePdf(invoice) {
      const response = await httpClient.get<Blob>(endpoints.invoices.pdf(invoice.id), {
        responseType: 'blob',
        // Le backend ne produit que le PDF : un Accept JSON serait refusé (406).
        headers: { Accept: `application/pdf, ${PROBLEM_JSON}` },
      });
      return { blob: response.data, filename: `${invoice.number}.pdf` };
    },
  };
}

export const subscriptionApi = subscriptionApiFor();
