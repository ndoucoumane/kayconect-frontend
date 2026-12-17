import { PROBLEM_JSON } from '@/services/api/api-error';
import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { Page } from '@/types/common';
import type { Invoice, Payment, Subscription } from '@/types/subscription';
import type { SubscriptionService } from './subscription-service';

export const subscriptionApi: SubscriptionService = {
  async get() {
    const { data } = await httpClient.get<Subscription>(endpoints.subscription.me);
    return data;
  },

  async startTrial(planCode) {
    const { data } = await httpClient.post<Subscription>(endpoints.subscription.trial, {
      planCode,
    });
    return data;
  },

  async checkout(planCode, billingPeriod) {
    const { data } = await httpClient.post<Payment>(endpoints.subscription.checkout, {
      planCode,
      billingPeriod,
    });
    return data;
  },

  async cancelPayment(paymentId) {
    const { data } = await httpClient.post<Payment>(
      endpoints.subscription.cancelPayment(paymentId),
    );
    return data;
  },

  async cancel() {
    const { data } = await httpClient.post<Subscription>(endpoints.subscription.cancel);
    return data;
  },

  async resume() {
    const { data } = await httpClient.post<Subscription>(endpoints.subscription.resume);
    return data;
  },

  async payments() {
    const { data } = await httpClient.get<Page<Payment>>(endpoints.subscription.payments, {
      params: { size: 50 },
    });
    return data;
  },

  async invoices() {
    const { data } = await httpClient.get<Page<Invoice>>(endpoints.invoices.list, {
      params: { size: 50 },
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
