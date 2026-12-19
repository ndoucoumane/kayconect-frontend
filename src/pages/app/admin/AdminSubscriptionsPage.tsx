import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import {
  AdminFilters,
  AdminPanel,
  AdminTable,
  PagedList,
  ShortId,
} from '@/features/admin/components/admin-ui';
import { useListParams } from '@/features/admin/use-list-params';
import { billingPeriodLabels, subscriptionStatusMeta } from '@/features/admin/labels';
import { subscriptionsQuery } from '@/features/admin/queries';
import { plansQuery } from '@/features/pricing/queries';
import { formatLongDate } from '@/lib/format';
import type { PlatformSubscription } from '@/types/admin';
import type { SubscriptionStatus } from '@/types/subscription';

export function AdminSubscriptionsPage() {
  const list = useListParams();
  const planCode = list.get('offre');
  const status = list.get('statut') as SubscriptionStatus | undefined;
  const subscriptions = useQuery(subscriptionsQuery({ planCode, status, page: list.page }));
  const plans = useQuery(plansQuery());

  return (
    <AdminPanel
      id="abonnements"
      title="Abonnements"
      description="Offres payantes et essais en cours, des comptes personnels comme des organisations."
    >
      <AdminFilters>
        <Select
          aria-label="Filtrer par offre"
          value={planCode ?? ''}
          onChange={(event) => list.update({ offre: event.target.value || undefined })}
        >
          <option value="">Toutes les offres</option>
          {(plans.data ?? [])
            .filter((plan) => !plan.free)
            .map((plan) => (
              <option key={plan.code} value={plan.code}>
                {plan.name}
              </option>
            ))}
        </Select>
        <Select
          aria-label="Filtrer par statut"
          value={status ?? ''}
          onChange={(event) => list.update({ statut: event.target.value || undefined })}
        >
          <option value="">Tous les statuts</option>
          {Object.entries(subscriptionStatusMeta).map(([value, meta]) => (
            <option key={value} value={value}>
              {meta.label}
            </option>
          ))}
        </Select>
      </AdminFilters>

      <PagedList
        query={subscriptions}
        label={['abonnement', 'abonnements']}
        emptyTitle="Aucun abonnement"
        emptyDescription="Les abonnements payants et les essais apparaîtront ici."
        onPage={list.setPage}
      >
        {(rows) => (
          <AdminTable<PlatformSubscription>
            caption="Abonnements"
            rows={rows}
            rowKey={(subscription) => subscription.id}
            columns={[
              {
                header: 'Offre',
                cell: (subscription) => (
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">{subscription.planName}</span>
                    {subscription.trial && <Badge tone="brand">Essai</Badge>}
                  </span>
                ),
              },
              {
                header: 'Titulaire',
                cell: (subscription) =>
                  subscription.organizationId ? (
                    <span>
                      Organisation <ShortId id={subscription.organizationId} />
                    </span>
                  ) : (
                    <span>
                      Compte <ShortId id={subscription.userId} />
                    </span>
                  ),
              },
              {
                header: 'Facturation',
                cell: (subscription) =>
                  [
                    subscription.billingPeriod && billingPeriodLabels[subscription.billingPeriod],
                    subscription.seats > 1 ? `${subscription.seats} sièges` : undefined,
                  ]
                    .filter(Boolean)
                    .join(' · ') || '—',
              },
              {
                header: 'Période',
                cell: (subscription) => (
                  <div className="flex flex-col">
                    <span>Jusqu’au {formatLongDate(subscription.currentPeriodEnd)}</span>
                    {subscription.cancelAtPeriodEnd && (
                      <span className="text-xs text-steel-600">Non renouvelé</span>
                    )}
                  </div>
                ),
              },
              {
                header: 'Statut',
                cell: (subscription) => (
                  <Badge tone={subscriptionStatusMeta[subscription.status].tone}>
                    {subscriptionStatusMeta[subscription.status].label}
                  </Badge>
                ),
              },
            ]}
          />
        )}
      </PagedList>
    </AdminPanel>
  );
}
