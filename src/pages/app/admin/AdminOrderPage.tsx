import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Heading } from '@/components/ui/Typography';
import { routes } from '@/constants/routes';
import { adminService } from '@/features/admin/api';
import {
  ActionDialog,
  AdminPanel,
  AdminTable,
  Detail,
  ShortId,
} from '@/features/admin/components/admin-ui';
import { orderQuery, useAdminAction } from '@/features/admin/queries';
import {
  fulfillmentLabels,
  orderStatusMeta,
  physicalCardStatusMeta,
} from '@/features/physical-cards/labels';
import { formatPrice } from '@/features/pricing/plan-offer';
import { formatDateTime, formatPhone } from '@/lib/format';
import { toApiError } from '@/services/api/api-error';
import type { OrderAdvanceInput, PlatformCardOrder } from '@/types/admin';
import type { CardOrderItem, PhysicalCard } from '@/types/physical-card';

type Action =
  | { kind: 'confirm' }
  | { kind: 'cancel' }
  | { kind: 'refund' }
  | { kind: 'advance'; status: OrderAdvanceInput['status'] };

const advanceLabels: Record<OrderAdvanceInput['status'], { button: string; title: string }> = {
  IN_PRODUCTION: { button: 'Lancer la fabrication', title: 'Passer la commande en fabrication' },
  SHIPPED: { button: 'Marquer expédiée', title: 'Expédier la commande' },
  READY_FOR_PICKUP: { button: 'Prête à retirer', title: 'Commande prête au retrait' },
  DELIVERED: { button: 'Marquer livrée', title: 'Commande remise au client' },
};

/** Actions possibles selon l'étape de la commande (mêmes transitions que le backend). */
function availableActions(order: PlatformCardOrder): Action[] {
  switch (order.status) {
    case 'PENDING_PAYMENT':
      return [{ kind: 'confirm' }, { kind: 'cancel' }];
    case 'PAID':
      return [{ kind: 'advance', status: 'IN_PRODUCTION' }, { kind: 'refund' }];
    case 'IN_PRODUCTION':
      return [
        {
          kind: 'advance',
          status: order.fulfillment === 'DELIVERY' ? 'SHIPPED' : 'READY_FOR_PICKUP',
        },
      ];
    case 'SHIPPED':
    case 'READY_FOR_PICKUP':
      return [{ kind: 'advance', status: 'DELIVERED' }];
    default:
      return [];
  }
}

function OrderActionDialog({
  order,
  action,
  onClose,
}: {
  order: PlatformCardOrder;
  action: Action;
  onClose: () => void;
}) {
  const [reference, setReference] = useState('');
  const [carrier, setCarrier] = useState('');
  const [tracking, setTracking] = useState('');
  const [carrierError, setCarrierError] = useState<string>();
  const mutation = useAdminAction((reason: string | undefined) => {
    switch (action.kind) {
      case 'confirm':
        return adminService.confirmOrderPayment(order.id, reference.trim() || undefined);
      case 'cancel':
        return adminService.cancelOrder(order.id, reason);
      case 'refund':
        return adminService.refundOrder(order.id, {
          refundReference: reference.trim() || undefined,
          reason,
        });
      case 'advance':
        return adminService.advanceOrder(order.id, {
          status: action.status,
          carrier: carrier.trim() || undefined,
          trackingNumber: tracking.trim() || undefined,
          note: reason,
        });
    }
  });

  const confirm = (reason: string | undefined) => {
    if (action.kind === 'advance' && action.status === 'SHIPPED' && !carrier.trim()) {
      setCarrierError('Indiquez le transporteur.');
      return;
    }
    mutation.mutate(reason, { onSuccess: onClose });
  };

  const total = formatPrice(order.totalAmount, order.currency);
  const common = {
    onClose,
    onConfirm: confirm,
    pending: mutation.isPending,
    error: mutation.error,
  };

  if (action.kind === 'confirm') {
    return (
      <ActionDialog
        {...common}
        title="Confirmer le règlement"
        description={`Vous confirmez avoir reçu ${total} pour la commande ${order.reference}. La facture est émise et les exemplaires sont créés.`}
        confirmLabel="Confirmer le règlement"
        withReason={false}
        extra={
          <FormField
            label="Référence du règlement"
            optional
            hint="Numéro de transaction Wave, Orange Money ou virement."
          >
            {(field) => (
              <Input
                {...field}
                value={reference}
                maxLength={100}
                onChange={(event) => setReference(event.target.value)}
              />
            )}
          </FormField>
        }
      />
    );
  }
  if (action.kind === 'cancel') {
    return (
      <ActionDialog
        {...common}
        title="Annuler la commande"
        description={`La commande ${order.reference} est annulée et les supports réservés reviennent en stock.`}
        confirmLabel="Annuler la commande"
        tone="danger"
      />
    );
  }
  if (action.kind === 'refund') {
    return (
      <ActionDialog
        {...common}
        title="Rembourser la commande"
        description={`Un avoir de ${total} est émis sur la facture de ${order.reference}. Effectuez le remboursement au client par le même moyen de paiement.`}
        confirmLabel="Rembourser"
        tone="danger"
        extra={
          <FormField label="Référence du remboursement" optional>
            {(field) => (
              <Input
                {...field}
                value={reference}
                maxLength={100}
                onChange={(event) => setReference(event.target.value)}
              />
            )}
          </FormField>
        }
      />
    );
  }
  return (
    <ActionDialog
      {...common}
      title={advanceLabels[action.status].title}
      description="Le client est prévenu par email du nouveau statut de sa commande."
      confirmLabel={advanceLabels[action.status].button}
      reasonLabel="Note"
      extra={
        action.status === 'SHIPPED' && (
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Transporteur" required error={carrierError}>
              {(field) => (
                <Input
                  {...field}
                  value={carrier}
                  maxLength={100}
                  placeholder="Ex. DHL, coursier"
                  onChange={(event) => setCarrier(event.target.value)}
                />
              )}
            </FormField>
            <FormField label="Numéro de suivi" optional>
              {(field) => (
                <Input
                  {...field}
                  value={tracking}
                  maxLength={100}
                  onChange={(event) => setTracking(event.target.value)}
                />
              )}
            </FormField>
          </div>
        )
      }
    />
  );
}

const actionButton = (action: Action) =>
  action.kind === 'confirm'
    ? { label: 'Confirmer le règlement', variant: 'primary' as const }
    : action.kind === 'cancel'
      ? { label: 'Annuler la commande', variant: 'secondary' as const }
      : action.kind === 'refund'
        ? { label: 'Rembourser', variant: 'secondary' as const }
        : { label: advanceLabels[action.status].button, variant: 'primary' as const };

export function AdminOrderPage() {
  const { orderId = '' } = useParams();
  const query = useQuery(orderQuery(orderId));
  const [action, setAction] = useState<Action | null>(null);

  if (query.isError) {
    return (
      <ErrorState
        title={
          toApiError(query.error).status === 404
            ? 'Commande introuvable'
            : 'La commande n’a pas pu être chargée'
        }
        onRetry={() => void query.refetch()}
      />
    );
  }
  if (!query.data) {
    return (
      <div aria-busy="true">
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  const order = query.data;
  const actions = availableActions(order);
  const status = orderStatusMeta[order.status];

  return (
    <div className="flex flex-col gap-6">
      <Link
        to={`${routes.admin}/commandes`}
        className="flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-steel-600 focus-ring hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Commandes
      </Link>

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Heading as="h2" size="md">
            Commande {order.reference}
          </Heading>
          <p className="text-sm text-fg-muted">
            Passée le {formatDateTime(order.createdAt)} · {fulfillmentLabels[order.fulfillment]}
          </p>
        </div>
        <Badge tone={status.tone}>{status.label}</Badge>
      </header>

      {actions.length > 0 && (
        <section
          aria-label="Actions"
          className="flex flex-wrap items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50/50 p-4"
        >
          <p className="mr-auto text-sm font-semibold text-ink">Prochaine étape</p>
          {actions.map((candidate) => {
            const button = actionButton(candidate);
            return (
              <Button
                key={button.label}
                variant={button.variant}
                size="sm"
                onClick={() => setAction(candidate)}
              >
                {button.label}
              </Button>
            );
          })}
        </section>
      )}
      {order.status === 'PENDING_PAYMENT' && order.instructions && (
        <Alert tone="info">{order.instructions}</Alert>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <AdminPanel id="articles" title="Cartes commandées" className="lg:col-span-2">
          <AdminTable<CardOrderItem>
            caption="Cartes commandées"
            rows={order.items ?? []}
            rowKey={(item) => `${item.productCode}-${item.digitalCardId}`}
            columns={[
              { header: 'Support', cell: (item) => item.productName },
              {
                header: 'Imprimé',
                cell: (item) =>
                  [item.printedName, item.printedTitle].filter(Boolean).join(' · ') || '—',
              },
              { header: 'Carte numérique', cell: (item) => <ShortId id={item.digitalCardId} /> },
              { header: 'Quantité', className: 'text-right', cell: (item) => item.quantity },
              {
                header: 'Montant',
                className: 'text-right tabular-nums',
                cell: (item) => formatPrice(item.amount, order.currency),
              },
            ]}
          />
          <dl className="ml-auto grid w-full max-w-xs gap-1 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt className="text-steel-600">Cartes</dt>
              <dd>{formatPrice(order.itemsAmount, order.currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-steel-600">Livraison</dt>
              <dd>{formatPrice(order.deliveryFee, order.currency)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-1 font-bold text-ink">
              <dt>Total</dt>
              <dd>{formatPrice(order.totalAmount, order.currency)}</dd>
            </div>
          </dl>
        </AdminPanel>

        <AdminPanel id="remise" title={fulfillmentLabels[order.fulfillment]}>
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Destinataire">{order.delivery?.recipientName}</Detail>
            <Detail label="Téléphone">
              {order.delivery?.recipientPhone && formatPhone(order.delivery.recipientPhone)}
            </Detail>
            {order.fulfillment === 'DELIVERY' && (
              <>
                <Detail label="Adresse">
                  {[order.delivery?.addressLine, order.delivery?.city].filter(Boolean).join(', ')}
                </Detail>
                <Detail label="Zone">{order.deliveryZoneName}</Detail>
                <Detail label="Transporteur">{order.carrier}</Detail>
                <Detail label="Suivi">{order.trackingNumber}</Detail>
              </>
            )}
            {order.delivery?.notes && <Detail label="Consignes">{order.delivery.notes}</Detail>}
          </dl>
        </AdminPanel>

        <AdminPanel id="reglement" title="Règlement">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Mode">{order.provider === 'MANUAL' ? 'Manuel' : order.provider}</Detail>
            <Detail label="Échéance">{order.expiresAt && formatDateTime(order.expiresAt)}</Detail>
            <Detail label="Réglée le">{order.paidAt && formatDateTime(order.paidAt)}</Detail>
            <Detail label="Référence du règlement">{order.providerReference}</Detail>
            <Detail label="Facture">{order.invoiceNumber}</Detail>
            <Detail label="Client">
              <ShortId id={order.requestedBy} />
            </Detail>
          </dl>
        </AdminPanel>

        <AdminPanel id="historique" title="Historique">
          <ol className="flex flex-col gap-3">
            {(order.history ?? []).map((change, index) => (
              <li key={`${change.status}-${index}`} className="flex flex-col gap-0.5 text-sm">
                <span className="flex flex-wrap items-center gap-2">
                  <Badge tone={orderStatusMeta[change.status].tone}>
                    {orderStatusMeta[change.status].label}
                  </Badge>
                  <span className="text-steel-600">{formatDateTime(change.changedAt)}</span>
                </span>
                {change.note && <span className="text-fg-muted">{change.note}</span>}
              </li>
            ))}
          </ol>
        </AdminPanel>

        <AdminPanel
          id="exemplaires"
          title="Exemplaires"
          description="Créés au règlement : un par carte commandée."
        >
          {(order.physicalCards ?? []).length === 0 ? (
            <p className="text-sm text-fg-muted">
              Aucun exemplaire tant que la commande n’est pas réglée.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {(order.physicalCards ?? []).map((card: PhysicalCard) => (
                <li
                  key={card.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line px-3 py-2 text-sm"
                >
                  <span className="font-semibold text-ink">{card.serialNumber}</span>
                  <Badge tone={physicalCardStatusMeta[card.status].tone}>
                    {physicalCardStatusMeta[card.status].label}
                  </Badge>
                  {card.encodedUrl && (
                    <code className="w-full text-xs break-all text-steel-600">
                      {card.encodedUrl}
                    </code>
                  )}
                </li>
              ))}
            </ul>
          )}
        </AdminPanel>
      </div>

      {action && (
        <OrderActionDialog order={order} action={action} onClose={() => setAction(null)} />
      )}
    </div>
  );
}
