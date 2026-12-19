import { useQuery } from '@tanstack/react-query';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { adminService } from '@/features/admin/api';
import {
  AdminFilters,
  AdminPanel,
  AdminTable,
  PagedList,
  ShortId,
} from '@/features/admin/components/admin-ui';
import { useListParams } from '@/features/admin/use-list-params';
import { notificationStatusMeta } from '@/features/admin/labels';
import {
  auditEventsQuery,
  auditVerificationQuery,
  notificationsQuery,
  useAdminAction,
} from '@/features/admin/queries';
import { formatDateTime } from '@/lib/format';
import { toApiError } from '@/services/api/api-error';
import type { AuditEvent, NotificationStatus, PlatformNotification } from '@/types/admin';

function RetryButton({ notification }: { notification: PlatformNotification }) {
  const retry = useAdminAction(() => adminService.retryNotification(notification.id));
  return (
    <Button
      size="sm"
      variant="secondary"
      loading={retry.isPending}
      onClick={() => retry.mutate(undefined)}
    >
      <RotateCcw aria-hidden="true" />
      Relancer
    </Button>
  );
}

function Notifications() {
  const list = useListParams();
  const status = list.get('envoi') as NotificationStatus | undefined;
  const notifications = useQuery(notificationsQuery({ status, page: list.page }));
  return (
    <AdminPanel
      id="emails"
      title="Emails envoyés"
      description="Emails de la plateforme (vérification, commandes, factures). Un envoi en échec peut être relancé."
    >
      <AdminFilters>
        <Select
          aria-label="Filtrer par état d’envoi"
          value={status ?? ''}
          onChange={(event) => list.update({ envoi: event.target.value || undefined })}
        >
          <option value="">Tous les envois</option>
          {Object.entries(notificationStatusMeta).map(([value, meta]) => (
            <option key={value} value={value}>
              {meta.label}
            </option>
          ))}
        </Select>
      </AdminFilters>
      <PagedList
        query={notifications}
        label={['email', 'emails']}
        emptyTitle="Aucun email"
        onPage={list.setPage}
      >
        {(rows) => (
          <AdminTable<PlatformNotification>
            caption="Emails envoyés"
            rows={rows}
            rowKey={(notification) => notification.id}
            columns={[
              {
                header: 'Objet',
                cell: (notification) => (
                  <div className="flex flex-col">
                    <span className="font-semibold text-ink">
                      {notification.subject ?? notification.type}
                    </span>
                    <span className="text-xs text-steel-600">{notification.recipientAddress}</span>
                  </div>
                ),
              },
              { header: 'Créé le', cell: (notification) => formatDateTime(notification.createdAt) },
              {
                header: 'État',
                cell: (notification) => (
                  <div className="flex flex-col gap-1">
                    <Badge tone={notificationStatusMeta[notification.status].tone}>
                      {notificationStatusMeta[notification.status].label}
                    </Badge>
                    {notification.lastError && (
                      <span className="text-xs text-danger-700">{notification.lastError}</span>
                    )}
                  </div>
                ),
              },
              {
                header: 'Tentatives',
                className: 'text-right tabular-nums',
                cell: (notification) => notification.attempts,
              },
              {
                header: 'Actions',
                cell: (notification) =>
                  notification.status === 'ABANDONED' ? (
                    <RetryButton notification={notification} />
                  ) : null,
              },
            ]}
          />
        )}
      </PagedList>
    </AdminPanel>
  );
}

function Audit() {
  const [page, setPage] = useState(0);
  const events = useQuery(auditEventsQuery({ page }));
  const verification = useQuery(auditVerificationQuery());
  return (
    <AdminPanel
      id="audit"
      title="Journal d’audit"
      description="Actions sensibles (administration, paiements, rôles), chaînées par empreintes : toute modification ou suppression d’une ligne est détectée."
      action={
        <Button
          size="sm"
          variant="secondary"
          loading={verification.isFetching}
          onClick={() => void verification.refetch()}
        >
          <ShieldCheck aria-hidden="true" />
          Vérifier l’intégrité
        </Button>
      }
    >
      {verification.isError && (
        <Alert tone="danger">{toApiError(verification.error).message}</Alert>
      )}
      {verification.data &&
        (verification.data.valid ? (
          <Alert tone="success">
            Journal intègre : {verification.data.checkedEntries} entrées vérifiées.
          </Alert>
        ) : (
          <Alert tone="danger">
            Le journal a été modifié : la chaîne d’empreintes est rompue. Contactez le support
            technique.
          </Alert>
        ))}
      <PagedList
        query={events}
        label={['événement', 'événements']}
        emptyTitle="Journal vide"
        onPage={setPage}
      >
        {(rows) => (
          <AdminTable<AuditEvent>
            caption="Journal d’audit"
            rows={rows}
            rowKey={(event) => event.id}
            columns={[
              { header: '#', className: 'tabular-nums', cell: (event) => event.sequence },
              { header: 'Date', cell: (event) => formatDateTime(event.occurredAt) },
              {
                header: 'Action',
                cell: (event) => <code className="text-xs text-ink">{event.action}</code>,
              },
              {
                header: 'Cible',
                cell: (event) => (
                  <span className="text-xs">
                    {event.targetType ?? '—'} <ShortId id={event.targetId} />
                  </span>
                ),
              },
              { header: 'Auteur', cell: (event) => <ShortId id={event.actorId} /> },
              {
                header: 'Détails',
                cell: (event) => {
                  const details = Object.entries(event.details ?? {});
                  return details.length === 0 ? (
                    '—'
                  ) : (
                    <span className="text-xs text-steel-600">
                      {details.map(([key, value]) => `${key} : ${String(value)}`).join(' · ')}
                    </span>
                  );
                },
              },
            ]}
          />
        )}
      </PagedList>
    </AdminPanel>
  );
}

export function AdminActivityPage() {
  return (
    <div className="flex flex-col gap-6">
      <Notifications />
      <Audit />
    </div>
  );
}
