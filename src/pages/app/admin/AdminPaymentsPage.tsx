import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { adminService } from '@/features/admin/api';
import {
  ActionDialog,
  AdminFilters,
  AdminPanel,
  AdminTable,
  PagedList,
  SearchField,
  ShortId,
} from '@/features/admin/components/admin-ui';
import { useListParams } from '@/features/admin/use-list-params';
import { billingPeriodLabels, paymentStatusMeta } from '@/features/admin/labels';
import { paymentsQuery, useAdminAction } from '@/features/admin/queries';
import { formatPrice } from '@/features/pricing/plan-offer';
import { formatDateTime } from '@/lib/format';
import type { PlatformPayment } from '@/types/admin';
import type { PaymentStatus } from '@/types/subscription';

type Action = { kind: 'confirm' | 'refund' | 'cancel'; payment: PlatformPayment };

const kindLabels = { NEW: 'Souscription', RENEWAL: 'Renouvellement', CHANGE: 'Changement d’offre' };

function PaymentDialog({ action, onClose }: { action: Action; onClose: () => void }) {
  const { kind, payment } = action;
  const [reference, setReference] = useState('');
  const mutation = useAdminAction((reason: string | undefined) =>
    kind === 'confirm'
      ? adminService.confirmPayment(payment.id, reference.trim() || undefined)
      : kind === 'refund'
        ? adminService.refundPayment(payment.id, {
            refundReference: reference.trim() || undefined,
            reason,
          })
        : adminService.cancelPayment(payment.id),
  );
  const amount = formatPrice(payment.amount, payment.currency);
  const referenceField = (label: string, hint?: string) => (
    <FormField label={label} optional hint={hint}>
      {(field) => (
        <Input
          {...field}
          value={reference}
          maxLength={100}
          onChange={(event) => setReference(event.target.value)}
        />
      )}
    </FormField>
  );
  const common = {
    onClose,
    onConfirm: (reason: string | undefined) => mutation.mutate(reason, { onSuccess: onClose }),
    pending: mutation.isPending,
    error: mutation.error,
  };

  if (kind === 'confirm') {
    return (
      <ActionDialog
        {...common}
        title="Confirmer le règlement"
        description={`Vous confirmez avoir reçu ${amount} pour la commande ${payment.reference} (${payment.planName}). L’abonnement est activé ou prolongé et la facture émise.`}
        confirmLabel="Confirmer le règlement"
        withReason={false}
        extra={referenceField(
          'Référence du règlement',
          'Numéro de transaction Wave, Orange Money ou virement.',
        )}
      />
    );
  }
  if (kind === 'refund') {
    return (
      <ActionDialog
        {...common}
        title="Rembourser le paiement"
        description={`Un avoir de ${amount} est émis. Si la période n’est pas terminée, l’abonnement prend fin immédiatement.`}
        confirmLabel="Rembourser"
        tone="danger"
        extra={referenceField('Référence du remboursement')}
      />
    );
  }
  return (
    <ActionDialog
      {...common}
      title="Annuler la commande d’abonnement"
      description={`La commande ${payment.reference} en attente est annulée ; le client pourra en passer une nouvelle.`}
      confirmLabel="Annuler la commande"
      tone="danger"
      withReason={false}
    />
  );
}

export function AdminPaymentsPage() {
  const list = useListParams();
  const status = list.get('statut') as PaymentStatus | undefined;
  const reference = list.get('reference');
  const payments = useQuery(paymentsQuery({ status, reference, page: list.page }));
  const [action, setAction] = useState<Action | null>(null);

  return (
    <AdminPanel
      id="paiements"
      title="Paiements d’abonnement"
      description="Règlements manuels (virement, mobile money) : confirmez-les à réception pour activer l’abonnement du client."
    >
      <AdminFilters>
        <SearchField
          label="Rechercher un paiement"
          placeholder="Référence (KC-…)"
          initial={reference}
          onSearch={(value) => list.update({ reference: value?.toUpperCase() })}
        />
        <Select
          aria-label="Filtrer par statut"
          value={status ?? ''}
          onChange={(event) => list.update({ statut: event.target.value || undefined })}
        >
          <option value="">Tous les statuts</option>
          {Object.entries(paymentStatusMeta).map(([value, meta]) => (
            <option key={value} value={value}>
              {meta.label}
            </option>
          ))}
        </Select>
      </AdminFilters>

      <PagedList
        query={payments}
        label={['paiement', 'paiements']}
        emptyTitle="Aucun paiement"
        emptyDescription="Les commandes d’abonnement des clients apparaîtront ici."
        onPage={list.setPage}
      >
        {(rows) => (
          <AdminTable<PlatformPayment>
            caption="Paiements d’abonnement"
            rows={rows}
            rowKey={(payment) => payment.id}
            columns={[
              {
                header: 'Référence',
                cell: (payment) => (
                  <div className="flex flex-col">
                    <span className="font-semibold text-ink">{payment.reference}</span>
                    <span className="text-xs text-steel-600">
                      {formatDateTime(payment.createdAt)}
                    </span>
                  </div>
                ),
              },
              {
                header: 'Offre',
                cell: (payment) => (
                  <div className="flex flex-col">
                    <span>
                      {payment.planName} · {billingPeriodLabels[payment.billingPeriod]}
                      {payment.seats > 1 ? ` · ${payment.seats} sièges` : ''}
                    </span>
                    <span className="text-xs text-steel-600">{kindLabels[payment.kind]}</span>
                  </div>
                ),
              },
              { header: 'Client', cell: (payment) => <ShortId id={payment.requestedBy} /> },
              {
                header: 'Montant',
                className: 'tabular-nums',
                cell: (payment) => formatPrice(payment.amount, payment.currency),
              },
              {
                header: 'Statut',
                cell: (payment) => (
                  <Badge tone={paymentStatusMeta[payment.status].tone}>
                    {paymentStatusMeta[payment.status].label}
                  </Badge>
                ),
              },
              {
                header: 'Actions',
                cell: (payment) =>
                  payment.status === 'PENDING' ? (
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" onClick={() => setAction({ kind: 'confirm', payment })}>
                        Confirmer
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setAction({ kind: 'cancel', payment })}
                      >
                        Annuler
                      </Button>
                    </div>
                  ) : payment.status === 'PAID' ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setAction({ kind: 'refund', payment })}
                    >
                      Rembourser
                    </Button>
                  ) : null,
              },
            ]}
          />
        )}
      </PagedList>

      {action && <PaymentDialog action={action} onClose={() => setAction(null)} />}
    </AdminPanel>
  );
}
