import { useQuery } from '@tanstack/react-query';
import { Check, CreditCard, Download, Nfc, Sparkles } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { CopyButton } from '@/components/shared/CopyButton';
import { Alert } from '@/components/ui/Alert';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { isDemoMode } from '@/features/auth/api';
import { includedCardsQuery } from '@/features/physical-cards/queries';
import {
  displayedPrice,
  effectivePeriod,
  formatPrice,
  planHighlights,
  yearlySavingMonths,
} from '@/features/pricing/plan-offer';
import { offerFor } from '@/features/pricing/offers';
import { plansQuery } from '@/features/pricing/queries';
import { subscriptionServiceFor } from '@/features/subscription/api';
import {
  invoicesQuery,
  paymentsQuery,
  subscriptionQuery,
  useCancelPayment,
  useCancelSubscription,
  useCheckout,
  useResumeSubscription,
  useStartTrial,
} from '@/features/subscription/queries';
import { cn } from '@/lib/cn';
import { saveBlob } from '@/lib/download';
import { formatLongDate } from '@/lib/format';
import { toApiError } from '@/services/api/api-error';
import type { Plan } from '@/types/pricing';
import type {
  BillingPeriod,
  Invoice,
  Payment,
  PaymentStatus,
  Subscription,
} from '@/types/subscription';

const periodLabels: Record<BillingPeriod, string> = { MONTHLY: 'Mensuel', YEARLY: 'Annuel' };

const paymentStatus: Record<PaymentStatus, { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'En attente de règlement', tone: 'warning' },
  PAID: { label: 'Réglée', tone: 'success' },
  CANCELED: { label: 'Annulée', tone: 'muted' },
  EXPIRED: { label: 'Expirée', tone: 'muted' },
  REFUNDED: { label: 'Remboursée', tone: 'neutral' },
};

function Panel({
  id,
  title,
  description,
  children,
  className,
}: {
  id: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn(
        'flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-7',
        className,
      )}
    >
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-title-sm text-ink">
          {title}
        </h2>
        {description && <p className="text-sm text-fg-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}

/** Statut de l'offre en une phrase, selon les dates fournies par le backend. */
function statusSummary(subscription: Subscription): {
  badge: string;
  tone: BadgeTone;
  text: string;
} {
  const end = subscription.currentPeriodEnd && formatLongDate(subscription.currentPeriodEnd);
  if (!subscription.status || subscription.plan.free) {
    return { badge: 'Gratuit', tone: 'neutral', text: 'Offre gratuite, sans limite de durée.' };
  }
  if (subscription.trial) {
    return {
      badge: 'Essai gratuit',
      tone: 'brand',
      text: `Essai jusqu’au ${end}. Sans commande d’ici là, votre compte revient à l’offre Gratuit.`,
    };
  }
  if (subscription.status === 'PAST_DUE') {
    return {
      badge: 'Échéance dépassée',
      tone: 'warning',
      text: `La période payée est terminée. Vos droits sont maintenus jusqu’au ${
        subscription.accessEnd ? formatLongDate(subscription.accessEnd) : end
      } : renouvelez pour continuer.`,
    };
  }
  if (subscription.cancelAtPeriodEnd) {
    return {
      badge: 'Résiliée',
      tone: 'warning',
      text: `Votre offre reste active jusqu’au ${end}, puis l’offre Gratuit s’applique.`,
    };
  }
  return {
    badge: 'Active',
    tone: 'success',
    text: `${subscription.billingPeriod ? `${periodLabels[subscription.billingPeriod]} · ` : ''}période payée jusqu’au ${end}.`,
  };
}

function Meter({ label, used, max }: { label: string; used: number; max: number }) {
  const ratio = max > 0 ? Math.min(1, used / max) : 0;
  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-baseline justify-between text-sm">
        <span className="font-semibold text-ink">{label}</span>
        <span className="text-steel-600">
          {used} / {max}
        </span>
      </p>
      <span
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={used}
        className="h-2 overflow-hidden rounded-full bg-mist"
      >
        <span
          className={cn(
            'block h-full rounded-full',
            ratio >= 1 ? 'bg-warning-600' : 'bg-brand-600',
          )}
          style={{ width: `${ratio * 100}%` }}
        />
      </span>
    </div>
  );
}

function CurrentPlan({
  subscription,
  organizationId,
  onNotice,
}: {
  subscription: Subscription;
  organizationId?: string | undefined;
  onNotice: (message: string) => void;
}) {
  const cancel = useCancelSubscription(organizationId);
  const resume = useResumeSubscription(organizationId);
  const renew = useCheckout(organizationId);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { badge, tone, text } = statusSummary(subscription);
  const paid = Boolean(subscription.status) && !subscription.trial && !subscription.plan.free;
  const { limits, usage } = subscription;

  return (
    <Panel id="offre-actuelle" title="Votre offre actuelle">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-title-md text-ink">{subscription.plan.name}</span>
        <Badge tone={tone}>{badge}</Badge>
      </div>
      <p className="-mt-2 text-fg-muted">{text}</p>
      {error && <Alert tone="danger">{error}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <Meter label="Cartes numériques" used={usage.cards} max={limits.maxCards} />
        <Meter label="Profils professionnels" used={usage.profiles} max={limits.maxProfiles} />
        {limits.maxSeats !== undefined && usage.seats !== undefined && (
          <Meter label="Sièges (membres et invitations)" used={usage.seats} max={limits.maxSeats} />
        )}
      </div>
      <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-steel-600">
        <li className="flex items-center gap-2">
          <Check aria-hidden="true" className="size-4 text-brand-600" />
          {limits.premiumTemplates ? 'Modèles premium inclus' : 'Modèles gratuits du Design Studio'}
        </li>
        <li className="flex items-center gap-2">
          <Check aria-hidden="true" className="size-4 text-brand-600" />
          {limits.analyticsHistoryDays
            ? `Statistiques des ${limits.analyticsHistoryDays} derniers jours`
            : 'Statistiques sans limite d’historique'}
        </li>
      </ul>

      {paid && subscription.billingPeriod && (
        <div className="flex flex-wrap gap-3 border-t border-line pt-5">
          <Button
            loading={renew.isPending}
            onClick={() => {
              setError(null);
              renew.mutate(
                {
                  planCode: subscription.plan.code,
                  billingPeriod: subscription.billingPeriod!,
                  seats: subscription.plan.perSeat ? subscription.seats : undefined,
                },
                {
                  onSuccess: () =>
                    onNotice(
                      'Commande de renouvellement créée : réglez-la avec la référence ci-dessous.',
                    ),
                  onError: (failure) => setError(toApiError(failure).message),
                },
              );
            }}
          >
            Renouveler maintenant
          </Button>
          {subscription.cancelAtPeriodEnd ? (
            <Button
              variant="secondary"
              loading={resume.isPending}
              onClick={() =>
                resume.mutate(undefined, {
                  onSuccess: () => onNotice('La résiliation est annulée : votre offre continue.'),
                  onError: (failure) => setError(toApiError(failure).message),
                })
              }
            >
              Annuler la résiliation
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => setConfirmCancel(true)}>
              Résilier à l’échéance
            </Button>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        onConfirm={() =>
          cancel.mutate(undefined, {
            onSuccess: () => {
              setConfirmCancel(false);
              onNotice('Résiliation enregistrée : votre offre reste active jusqu’à l’échéance.');
            },
            onError: (failure) => {
              setConfirmCancel(false);
              setError(toApiError(failure).message);
            },
          })
        }
        pending={cancel.isPending}
        tone="danger"
        title="Résilier votre abonnement ?"
        description={`Votre offre ${subscription.plan.name} reste active jusqu’au ${
          subscription.currentPeriodEnd ? formatLongDate(subscription.currentPeriodEnd) : 'terme'
        }, puis l’offre Gratuit s’applique. Vous pourrez annuler la résiliation d’ici là.`}
        confirmLabel="Résilier à l’échéance"
      />
    </Panel>
  );
}

function PendingPayment({
  payment,
  organizationId,
  onNotice,
}: {
  payment: Payment;
  organizationId?: string | undefined;
  onNotice: (message: string) => void;
}) {
  const cancel = useCancelPayment(organizationId);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <section
      id="commande-en-attente"
      aria-labelledby="commande-titre"
      className="flex flex-col gap-5 rounded-2xl border border-brand-200 bg-brand-50 p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="commande-titre" className="text-title-sm text-ink">
            Commande en attente de règlement
          </h2>
          <p className="mt-1 text-sm text-steel-600">
            {payment.planName} · {periodLabels[payment.billingPeriod]}
            {payment.seats > 1 && ` · ${payment.seats} sièges`}
            {payment.expiresAt && ` · à régler avant le ${formatLongDate(payment.expiresAt)}`}
          </p>
        </div>
        <p className="text-[1.75rem] leading-none font-extrabold tracking-[-0.03em] text-ink">
          {formatPrice(payment.amount, payment.currency)}
        </p>
      </div>
      {payment.credit > 0 && (
        <p className="-mt-2 text-sm text-steel-600">
          Prix de la période {formatPrice(payment.price, payment.currency)}, moins{' '}
          {formatPrice(payment.credit, payment.currency)} pour le temps restant sur votre offre
          actuelle.
        </p>
      )}

      <div className="flex flex-col gap-2 rounded-xl bg-white p-4 ring-1 ring-brand-100">
        <p className="text-sm font-semibold text-steel-600">Référence à indiquer</p>
        <div className="flex flex-wrap items-center gap-3">
          <code className="text-lg font-extrabold tracking-wider text-ink">
            {payment.reference}
          </code>
          <CopyButton value={payment.reference} />
        </div>
        {payment.instructions && (
          <p className="text-[0.9375rem] leading-relaxed text-ink">{payment.instructions}</p>
        )}
      </div>
      <p className="text-sm text-steel-600">
        Votre offre est activée dès que le règlement est confirmé par notre équipe ; la facture est
        alors disponible ci-dessous.
      </p>
      {error && <Alert tone="danger">{error}</Alert>}
      <Button variant="secondary" className="self-start" onClick={() => setConfirm(true)}>
        Annuler la commande
      </Button>

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() =>
          cancel.mutate(payment.id, {
            onSuccess: () => {
              setConfirm(false);
              onNotice('Commande annulée.');
            },
            onError: (failure) => {
              setConfirm(false);
              setError(toApiError(failure).message);
            },
          })
        }
        pending={cancel.isPending}
        tone="danger"
        title="Annuler cette commande ?"
        description={`La commande ${payment.reference} ne pourra plus être réglée. Vous pourrez en passer une nouvelle à tout moment.`}
        confirmLabel="Annuler la commande"
        cancelLabel="Garder la commande"
      />
    </section>
  );
}

function PlanOption({
  plan,
  period: requestedPeriod,
  subscription,
  highlighted,
  organizationId,
  onNotice,
}: {
  plan: Plan;
  period: BillingPeriod;
  subscription: Subscription;
  highlighted: boolean;
  organizationId?: string | undefined;
  onNotice: (message: string) => void;
}) {
  const trial = useStartTrial(organizationId);
  const checkout = useCheckout(organizationId);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Offre par collaborateur : au moins les sièges déjà occupés (membres et invitations).
  const minSeats = Math.max(1, subscription.usage.seats ?? 1);
  const [seats, setSeats] = useState(Math.max(minSeats, subscription.seats ?? 1));
  // Une offre sans tarif mensuel se commande à l'année, quelle que soit la périodicité choisie.
  const period = effectivePeriod(plan, requestedPeriod);
  // Mêmes libellés que la page Tarifs pour Basic, Pro et Elite (ex. « paiement unique »).
  const offer = offerFor(plan.code);
  const price = displayedPrice(plan, period);
  const unit = offer?.unit ? ` ${offer.unit}` : price.unit;
  const note = offer?.note ?? price.note;
  const current = subscription.plan.code === plan.code;
  const unitAmount = period === 'YEARLY' ? plan.yearlyPrice : plan.monthlyPrice;
  const amount = unitAmount !== undefined ? unitAmount * (plan.perSeat ? seats : 1) : undefined;
  const seatsParam = plan.perSeat ? seats : undefined;
  // L'essai n'est proposé qu'une fois, avant tout abonnement (le backend refuse sinon).
  const canTry = Boolean(plan.trialDays) && !subscription.status;

  return (
    <article
      aria-labelledby={`option-${plan.code}`}
      className={cn(
        'flex flex-col gap-4 rounded-2xl border p-5 sm:p-6',
        highlighted ? 'border-brand-600 ring-2 ring-brand-600/15' : 'border-line',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={`option-${plan.code}`} className="text-title-sm text-ink">
          {plan.name}
        </h3>
        {current && <Badge tone="brand">Votre offre</Badge>}
      </div>
      <p className="flex flex-wrap items-baseline gap-x-1.5">
        <span className="text-[1.75rem] leading-none font-extrabold tracking-[-0.03em] text-ink">
          {price.amount}
        </span>
        {unit && <span className="text-sm font-semibold text-steel-600">{unit}</span>}
      </p>
      {note && <p className="-mt-2 text-sm text-steel-600">{note}</p>}
      <ul className="flex flex-col gap-2 text-sm">
        {planHighlights(plan).map((line) => (
          <li key={line} className="flex gap-2 text-ink">
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-600" />
            {line}
          </li>
        ))}
      </ul>
      {plan.perSeat && !plan.free && (
        <FormField
          label="Nombre de collaborateurs"
          hint={`Au moins ${minSeats} : membres et invitations en attente.`}
        >
          {(field) => (
            <Input
              {...field}
              type="number"
              inputMode="numeric"
              min={minSeats}
              max={1000}
              value={seats}
              onChange={(event) =>
                setSeats(Math.min(1000, Math.max(minSeats, Number(event.target.value) || minSeats)))
              }
            />
          )}
        </FormField>
      )}
      {error && <Alert tone="danger">{error}</Alert>}
      {!plan.free && amount !== undefined && (
        <div className="mt-auto flex flex-col gap-2 pt-2">
          {canTry && (
            <Button
              loading={trial.isPending}
              onClick={() => {
                setError(null);
                trial.mutate(
                  { planCode: plan.code, seats: seatsParam },
                  {
                    onSuccess: () =>
                      onNotice(`Votre essai ${plan.name} de ${plan.trialDays} jours a commencé.`),
                    onError: (failure) => setError(toApiError(failure).message),
                  },
                );
              }}
            >
              <Sparkles aria-hidden="true" />
              Essayer {plan.trialDays} jours gratuitement
            </Button>
          )}
          <Button
            variant={canTry ? 'secondary' : 'primary'}
            onClick={() => {
              setError(null);
              setConfirm(true);
            }}
          >
            <CreditCard aria-hidden="true" />
            {current && !subscription.trial ? 'Renouveler' : `Commander ${plan.name}`}
          </Button>
        </div>
      )}
      {plan.free && subscription.status && !subscription.plan.free && (
        <p className="mt-auto text-sm text-steel-600">
          S’applique automatiquement à la fin de votre abonnement ou de votre essai.
        </p>
      )}

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() =>
          checkout.mutate(
            { planCode: plan.code, billingPeriod: period, seats: seatsParam },
            {
              onSuccess: () => {
                setConfirm(false);
                onNotice(
                  'Commande créée : réglez-la avec la référence et les consignes ci-dessous.',
                );
              },
              onError: (failure) => {
                setConfirm(false);
                setError(toApiError(failure).message);
              },
            },
          )
        }
        pending={checkout.isPending}
        title={`Commander ${plan.name} (${periodLabels[period].toLowerCase()}) ?`}
        // Montant pour la période (et le nombre de sièges des offres par collaborateur).
        description={`Montant : ${amount !== undefined ? formatPrice(amount, plan.currency) : ''}${
          plan.perSeat ? ` pour ${seats} collaborateur${seats > 1 ? 's' : ''}` : ''
        }${
          subscription.status && !subscription.trial
            ? ', moins le temps restant sur votre offre actuelle'
            : ''
        }. Vous recevrez une référence et les consignes de règlement ; l’offre est activée dès la confirmation du paiement. Une commande encore en attente est remplacée.`}
        confirmLabel="Passer la commande"
      />
    </article>
  );
}

function History({ organizationId }: { organizationId?: string | undefined }) {
  const payments = useQuery(paymentsQuery(organizationId));
  const invoices = useQuery(invoicesQuery(organizationId));
  const [error, setError] = useState<string | null>(null);

  const download = async (invoice: Pick<Invoice, 'id' | 'number'>) => {
    setError(null);
    try {
      const { blob, filename } = await subscriptionServiceFor(organizationId).invoicePdf(invoice);
      saveBlob(blob, filename);
    } catch (failure) {
      setError(toApiError(failure).message);
    }
  };

  const invoiceList = invoices.data?.content ?? [];
  return (
    <Panel
      id="historique"
      title="Commandes et factures"
      description="Vos commandes, de la plus récente à la plus ancienne. La facture est émise au règlement."
    >
      {error && <Alert tone="danger">{error}</Alert>}
      {payments.isError ? (
        <ErrorState
          title="L’historique n’a pas pu être chargé"
          onRetry={() => void payments.refetch()}
        />
      ) : !payments.data ? (
        <Skeleton className="h-24 rounded-xl" />
      ) : payments.data.content.length === 0 ? (
        <p className="text-sm text-steel-600">Aucune commande pour le moment.</p>
      ) : (
        <div
          role="region"
          aria-label="Historique des commandes (défilement horizontal sur petit écran)"
          // Focalisable : la zone défile au clavier quand le tableau dépasse l'écran.
          tabIndex={0}
          className="relative overflow-x-auto rounded-xl border border-line focus-ring"
        >
          <table className="w-full min-w-[620px] text-sm">
            <caption className="sr-only">Historique des commandes</caption>
            <thead>
              <tr className="border-b border-line bg-mist text-left text-steel-600">
                <th scope="col" className="p-3 font-semibold">
                  Date
                </th>
                <th scope="col" className="p-3 font-semibold">
                  Offre
                </th>
                <th scope="col" className="p-3 font-semibold">
                  Référence
                </th>
                <th scope="col" className="p-3 text-right font-semibold">
                  Montant
                </th>
                <th scope="col" className="p-3 font-semibold">
                  Statut
                </th>
                <th scope="col" className="p-3 font-semibold">
                  <span className="sr-only">Facture</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {payments.data.content.map((payment) => (
                <tr key={payment.id} className="border-b border-line last:border-0">
                  <td className="p-3 whitespace-nowrap text-ink">
                    {formatLongDate(payment.createdAt)}
                  </td>
                  <td className="p-3 text-ink">
                    {payment.planName} · {periodLabels[payment.billingPeriod].toLowerCase()}
                  </td>
                  <td className="p-3 font-mono text-xs text-steel-600">{payment.reference}</td>
                  <td className="p-3 text-right font-semibold whitespace-nowrap text-ink">
                    {formatPrice(payment.amount, payment.currency)}
                  </td>
                  <td className="p-3">
                    <Badge tone={paymentStatus[payment.status].tone}>
                      {paymentStatus[payment.status].label}
                    </Badge>
                  </td>
                  <td className="p-3 text-right">
                    {payment.invoiceId && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          void download({ id: payment.invoiceId!, number: payment.reference })
                        }
                      >
                        <Download aria-hidden="true" />
                        Facture
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {invoiceList.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-line pt-5">
          <h3 className="font-bold text-ink">Factures et avoirs</h3>
          <ul className="flex flex-col divide-y divide-line">
            {invoiceList.map((invoice) => (
              <li key={invoice.id} className="flex flex-wrap items-center gap-3 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">
                    {invoice.kind === 'CREDIT_NOTE' ? 'Avoir' : 'Facture'} {invoice.number}
                  </span>
                  <span className="block text-sm text-steel-600">
                    {formatLongDate(invoice.issuedAt)} ·{' '}
                    {formatPrice(invoice.totalAmount, invoice.currency)} TTC
                  </span>
                </span>
                <Button variant="secondary" size="sm" onClick={() => void download(invoice)}>
                  <Download aria-hidden="true" />
                  PDF
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Panel>
  );
}

/**
 * Abonnement personnel, ou d'une organisation (`organizationId`, intégré à son espace) : offre en
 * cours, commande en attente, changement d'offre, historique.
 */
export function SubscriptionPage({ organizationId }: { organizationId?: string | undefined }) {
  const [searchParams] = useSearchParams();
  const requested = searchParams.get('offre')?.toUpperCase();
  const [period, setPeriod] = useState<BillingPeriod>(
    searchParams.get('periode') === 'mensuel' ? 'MONTHLY' : 'YEARLY',
  );
  const [notice, setNotice] = useState<string | null>(null);
  const subscription = useQuery(subscriptionQuery(organizationId));
  const plans = useQuery(plansQuery());
  const scope = organizationId ? 'ORGANIZATION' : 'PERSONAL';
  const personal = (plans.data ?? []).filter((plan) => plan.scope === scope && !plan.quoteOnly);
  const savings = Math.max(0, ...personal.map(yearlySavingMonths));
  // Offres personnelles à l'année seulement : pas de choix de périodicité.
  const monthlyOffered = personal.some((plan) => plan.monthlyPrice !== undefined);
  const includedCards = useQuery({ ...includedCardsQuery(), enabled: !organizationId });

  return (
    <div className="flex max-w-5xl flex-col gap-8">
      {!organizationId && <title>{`Abonnement — ${brand.name}`}</title>}
      {!organizationId && (
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Eyebrow>Abonnement</Eyebrow>
            {isDemoMode && <Badge tone="warning">Démonstration</Badge>}
          </div>
          <Heading as="h1" size="lg">
            Votre offre
          </Heading>
          <p className="text-fg-muted">
            Vos limites, vos commandes et vos factures. Les prix sont en francs CFA.
          </p>
        </header>
      )}

      {notice && <Alert tone="success">{notice}</Alert>}
      {(includedCards.data ?? []).map((included) => (
        <Alert key={included.id} tone="info" title="Votre carte NFC vous attend">
          <p>
            Votre offre {included.planName} inclut une {included.product.name}, offerte et livrée
            gratuitement.
          </p>
          <ButtonLink
            to={`${routes.appOrderCards}?incluse=${encodeURIComponent(included.id)}`}
            size="sm"
            className="mt-3"
          >
            <Nfc aria-hidden="true" />
            Commander ma carte
          </ButtonLink>
        </Alert>
      ))}

      {subscription.isError ? (
        <ErrorState
          title="Votre offre n’a pas pu être chargée"
          onRetry={() => void subscription.refetch()}
        />
      ) : !subscription.data ? (
        <div aria-busy="true" className="flex flex-col gap-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : (
        <>
          <CurrentPlan
            subscription={subscription.data}
            organizationId={organizationId}
            onNotice={setNotice}
          />
          {subscription.data.pendingPayment && (
            <PendingPayment
              payment={subscription.data.pendingPayment}
              organizationId={organizationId}
              onNotice={setNotice}
            />
          )}

          <Panel
            id="changer-offre"
            title="Changer d’offre"
            description={
              monthlyOffered
                ? 'Le paiement annuel revient moins cher. Une nouvelle offre est activée dès la confirmation du règlement.'
                : 'Offres à l’année, chacune avec sa carte NFC. Une nouvelle offre est activée dès la confirmation du règlement.'
            }
          >
            {monthlyOffered && (
              <div className="flex flex-wrap items-center gap-3">
                <SegmentedControl
                  label="Périodicité de paiement"
                  options={[
                    { value: 'MONTHLY', label: 'Mensuel' },
                    { value: 'YEARLY', label: 'Annuel' },
                  ]}
                  value={period}
                  onChange={setPeriod}
                  size="sm"
                />
                {savings > 0 && <Badge tone="success">Annuel : {savings} mois offerts</Badge>}
              </div>
            )}
            {plans.isError ? (
              <ErrorState
                title="Les offres n’ont pas pu être chargées"
                onRetry={() => void plans.refetch()}
              />
            ) : !plans.data ? (
              <Skeleton className="h-72 rounded-2xl" />
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {personal.map((plan) => (
                  <PlanOption
                    key={plan.code}
                    plan={plan}
                    period={period}
                    subscription={subscription.data}
                    highlighted={requested === plan.code}
                    organizationId={organizationId}
                    onNotice={setNotice}
                  />
                ))}
              </div>
            )}
          </Panel>

          <History organizationId={organizationId} />
        </>
      )}
    </div>
  );
}
