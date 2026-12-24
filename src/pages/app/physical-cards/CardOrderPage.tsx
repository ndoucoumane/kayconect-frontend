import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Check, Download, Truck } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { CopyButton } from '@/components/shared/CopyButton';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { cardsListQuery } from '@/features/cards/queries';
import {
  fulfillmentLabels,
  materialLabels,
  orderStatusMeta,
  orderSteps,
  physicalCardStatusMeta,
  technologyLabels,
} from '@/features/physical-cards/labels';
import { cardOrderQuery, useCancelOrder } from '@/features/physical-cards/queries';
import { formatPrice } from '@/features/pricing/plan-offer';
import { subscriptionService } from '@/features/subscription/api';
import { cn } from '@/lib/cn';
import { saveBlob } from '@/lib/download';
import { formatDateTime, formatLongDate, formatPhone } from '@/lib/format';
import { toApiError } from '@/services/api/api-error';
import type { CardOrder } from '@/types/physical-card';

function Timeline({ order }: { order: CardOrder }) {
  const reached = new Map((order.history ?? []).map((change) => [change.status, change.changedAt]));
  const steps = orderSteps(order.fulfillment);
  const stopped = ['CANCELED', 'EXPIRED', 'REFUNDED'].includes(order.status);
  return (
    <ol className="flex flex-col gap-4">
      {steps.map((step) => {
        const at = reached.get(step.status);
        return (
          <li key={step.status} className="flex items-start gap-3">
            <span
              className={cn(
                'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full',
                at ? 'bg-brand-600 text-white' : 'border-2 border-line bg-white',
              )}
            >
              {at && <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />}
            </span>
            <span>
              <span className={cn('block font-semibold', at ? 'text-ink' : 'text-steel-600')}>
                {step.label}
                <span className="sr-only">{at ? ' : fait' : ' : à venir'}</span>
              </span>
              {at && <span className="block text-sm text-steel-600">{formatDateTime(at)}</span>}
            </span>
          </li>
        );
      })}
      {stopped && (
        <li className="flex items-start gap-3">
          <span className="mt-0.5 size-6 shrink-0 rounded-full bg-steel-400" />
          <span className="font-semibold text-ink">{orderStatusMeta[order.status].label}</span>
        </li>
      )}
    </ol>
  );
}

function OrderDetail({ order }: { order: CardOrder }) {
  const location = useLocation();
  const placed = (location.state as { placed?: boolean } | null)?.placed === true;
  const cancel = useCancelOrder();
  const cards = useQuery(cardsListQuery());
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cardLabel = (id: string) =>
    cards.data?.content.find((card) => card.id === id)?.label ?? 'Carte numérique';
  const status = orderStatusMeta[order.status];
  const pending = order.status === 'PENDING_PAYMENT';

  const downloadInvoice = async () => {
    if (!order.invoiceId) return;
    setError(null);
    try {
      const { blob, filename } = await subscriptionService.invoicePdf({
        id: order.invoiceId,
        number: order.invoiceNumber ?? order.reference,
      });
      saveBlob(blob, filename);
    } catch (failure) {
      setError(toApiError(failure).message);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <title>{`Commande ${order.reference} — ${brand.name}`}</title>
      <Link
        to={routes.appPhysicalCards}
        className="flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-steel-600 focus-ring hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Cartes physiques
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Heading as="h1" size="lg">
            Commande {order.reference}
          </Heading>
          <p className="mt-2 text-fg-muted">
            Passée le {formatLongDate(order.createdAt)} · {fulfillmentLabels[order.fulfillment]}
            {order.deliveryZoneName && ` (${order.deliveryZoneName})`}
          </p>
        </div>
        <Badge tone={status.tone}>{status.label}</Badge>
      </header>

      {placed && pending && (
        <Alert tone="success">
          Commande enregistrée : réglez-la avec la référence et les consignes ci-dessous.
        </Alert>
      )}
      {error && <Alert tone="danger">{error}</Alert>}

      {pending && (
        <section
          aria-labelledby="reglement"
          className="flex flex-col gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="reglement" className="text-title-sm text-ink">
                Règlement attendu
              </h2>
              {order.expiresAt && (
                <p className="mt-1 text-sm text-steel-600">
                  À régler avant le {formatLongDate(order.expiresAt)} ; sinon, la commande expire et
                  les supports réservés sont libérés.
                </p>
              )}
            </div>
            <p className="text-[1.75rem] leading-none font-extrabold tracking-[-0.03em] text-ink">
              {formatPrice(order.totalAmount, order.currency)}
            </p>
          </div>
          <div className="flex flex-col gap-2 rounded-xl bg-white p-4 ring-1 ring-brand-100">
            <p className="text-sm font-semibold text-steel-600">Référence à indiquer</p>
            <div className="flex flex-wrap items-center gap-3">
              <code className="text-lg font-extrabold tracking-wider text-ink">
                {order.reference}
              </code>
              <CopyButton value={order.reference} />
            </div>
            {order.instructions && (
              <p className="text-[0.9375rem] leading-relaxed text-ink">{order.instructions}</p>
            )}
          </div>
          <Button variant="secondary" className="self-start" onClick={() => setConfirm(true)}>
            Annuler la commande
          </Button>
        </section>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section
          aria-labelledby="contenu-commande"
          className="flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-7"
        >
          <h2 id="contenu-commande" className="text-title-sm text-ink">
            Contenu
          </h2>
          <ul className="flex flex-col divide-y divide-line">
            {(order.items ?? []).map((item, index) => (
              <li key={`${item.productCode}-${index}`} className="flex flex-wrap gap-3 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">
                    {item.quantity} × {item.productName}
                  </span>
                  <span className="block text-sm text-steel-600">
                    {cardLabel(item.digitalCardId)}
                    {item.printedName && ` · ${item.printedName}`}
                    {item.printedTitle && `, ${item.printedTitle}`}
                  </span>
                </span>
                <span className="font-semibold whitespace-nowrap text-ink">
                  {formatPrice(item.amount, order.currency)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 border-t border-line pt-4 text-sm">
            <dt className="text-steel-600">Cartes</dt>
            <dd className="text-right text-ink">
              {formatPrice(order.itemsAmount, order.currency)}
            </dd>
            <dt className="text-steel-600">{fulfillmentLabels[order.fulfillment]}</dt>
            <dd className="text-right text-ink">
              {order.deliveryFee > 0 ? formatPrice(order.deliveryFee, order.currency) : 'Gratuit'}
            </dd>
            <dt className="font-bold text-ink">Total TTC</dt>
            <dd className="text-right font-extrabold text-ink">
              {/* Carte incluse dans une offre : rien n'a été réglé pour cette commande. */}
              {order.included
                ? 'Offerte avec votre offre'
                : formatPrice(order.totalAmount, order.currency)}
            </dd>
          </dl>
          {order.invoiceId && (
            <Button
              variant="secondary"
              className="self-start"
              onClick={() => void downloadInvoice()}
            >
              <Download aria-hidden="true" />
              Facture {order.invoiceNumber}
            </Button>
          )}
        </section>

        <div className="flex min-w-0 flex-col gap-6">
          <section
            aria-labelledby="suivi"
            className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-7"
          >
            <h2 id="suivi" className="text-title-sm text-ink">
              Suivi
            </h2>
            <Timeline order={order} />
            {order.trackingNumber && (
              <p className="flex items-center gap-2 text-sm text-ink">
                <Truck aria-hidden="true" className="size-4 text-brand-600" />
                {order.carrier ? `${order.carrier} · ` : ''}
                {order.trackingNumber}
              </p>
            )}
          </section>
          {order.delivery && (
            <section
              aria-labelledby="destinataire"
              className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-5 text-sm sm:p-7"
            >
              <h2 id="destinataire" className="mb-2 text-title-sm text-ink">
                {order.fulfillment === 'DELIVERY' ? 'Livraison' : 'Retrait'}
              </h2>
              <p className="font-semibold text-ink">{order.delivery.recipientName}</p>
              <p className="text-steel-600">{formatPhone(order.delivery.recipientPhone)}</p>
              {order.delivery.addressLine && (
                <p className="text-steel-600">
                  {order.delivery.addressLine}
                  {order.delivery.city && `, ${order.delivery.city}`}
                </p>
              )}
              {order.delivery.notes && <p className="text-steel-600">{order.delivery.notes}</p>}
            </section>
          )}
        </div>
      </div>

      {(order.physicalCards ?? []).length > 0 && (
        <section
          aria-labelledby="exemplaires"
          className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-7"
        >
          <h2 id="exemplaires" className="text-title-sm text-ink">
            Exemplaires produits
          </h2>
          <ul className="flex flex-col divide-y divide-line">
            {order.physicalCards!.map((card) => (
              <li key={card.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                <code className="font-bold text-ink">{card.serialNumber}</code>
                <span className="text-steel-600">
                  {materialLabels[card.material]} · {technologyLabels[card.technology]}
                </span>
                <Badge tone={physicalCardStatusMeta[card.status].tone} className="ml-auto">
                  {physicalCardStatusMeta[card.status].label}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() =>
          cancel.mutate(order.id, {
            onSuccess: () => setConfirm(false),
            onError: (failure) => {
              setConfirm(false);
              setError(toApiError(failure).message);
            },
          })
        }
        pending={cancel.isPending}
        tone="danger"
        title="Annuler cette commande ?"
        description={`La commande ${order.reference} ne pourra plus être réglée et les supports réservés seront libérés.`}
        confirmLabel="Annuler la commande"
        cancelLabel="Garder la commande"
      />
    </div>
  );
}

export function CardOrderPage() {
  const { orderId = '' } = useParams();
  const order = useQuery(cardOrderQuery(orderId));
  if (order.isError) {
    const notFound = toApiError(order.error).status === 404;
    return (
      <ErrorState
        title={notFound ? 'Commande introuvable' : 'La commande n’a pas pu être chargée'}
        onRetry={notFound ? undefined : () => void order.refetch()}
      />
    );
  }
  if (!order.data) {
    return (
      <div aria-busy="true" className="flex flex-col gap-6">
        <Skeleton className="h-16 w-80" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }
  return <OrderDetail order={order.data} />;
}
