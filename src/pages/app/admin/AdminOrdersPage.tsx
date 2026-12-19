import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { routes } from '@/constants/routes';
import {
  AdminFilters,
  AdminPanel,
  AdminTable,
  PagedList,
  SearchField,
} from '@/features/admin/components/admin-ui';
import { useListParams } from '@/features/admin/use-list-params';
import { ordersQuery } from '@/features/admin/queries';
import { fulfillmentLabels, orderStatusMeta } from '@/features/physical-cards/labels';
import { formatPrice } from '@/features/pricing/plan-offer';
import { formatDateTime } from '@/lib/format';
import type { PlatformCardOrder } from '@/types/admin';
import type { CardOrderStatus } from '@/types/physical-card';

export function AdminOrdersPage() {
  const list = useListParams();
  const status = list.get('statut') as CardOrderStatus | undefined;
  const reference = list.get('reference');
  const orders = useQuery(ordersQuery({ status, reference, page: list.page }));
  const update = list.update;

  return (
    <AdminPanel
      id="commandes"
      title="Commandes de cartes physiques"
      description="Toutes les commandes des clients. Ouvrez une commande pour confirmer son règlement, puis suivre sa fabrication et sa livraison."
    >
      <AdminFilters>
        <SearchField
          label="Rechercher une commande"
          placeholder="Référence (CMD-…)"
          initial={reference}
          onSearch={(value) => update({ reference: value?.toUpperCase() })}
        />
        <Select
          aria-label="Filtrer par statut"
          value={status ?? ''}
          onChange={(event) => update({ statut: event.target.value || undefined })}
        >
          <option value="">Tous les statuts</option>
          {Object.entries(orderStatusMeta).map(([value, meta]) => (
            <option key={value} value={value}>
              {meta.label}
            </option>
          ))}
        </Select>
      </AdminFilters>

      <PagedList
        query={orders}
        label={['commande', 'commandes']}
        emptyTitle="Aucune commande"
        emptyDescription={
          status || reference
            ? 'Aucune commande ne correspond aux filtres.'
            : 'Les commandes de cartes des clients apparaîtront ici.'
        }
        onPage={list.setPage}
      >
        {(rows) => (
          <AdminTable<PlatformCardOrder>
            caption="Commandes de cartes"
            rows={rows}
            rowKey={(order) => order.id}
            columns={[
              {
                header: 'Référence',
                cell: (order) => (
                  <Link
                    to={routes.adminOrder(order.id)}
                    className="rounded-sm font-semibold text-accent focus-ring hover:underline"
                  >
                    {order.reference}
                  </Link>
                ),
              },
              { header: 'Passée le', cell: (order) => formatDateTime(order.createdAt) },
              {
                header: 'Statut',
                cell: (order) => (
                  <Badge tone={orderStatusMeta[order.status].tone}>
                    {orderStatusMeta[order.status].label}
                  </Badge>
                ),
              },
              {
                header: 'Remise',
                cell: (order) =>
                  order.fulfillment === 'DELIVERY'
                    ? `${fulfillmentLabels.DELIVERY}${order.deliveryZoneName ? ` · ${order.deliveryZoneName}` : ''}`
                    : fulfillmentLabels.PICKUP,
              },
              {
                header: 'Total',
                className: 'text-right tabular-nums',
                cell: (order) => formatPrice(order.totalAmount, order.currency),
              },
            ]}
          />
        )}
      </PagedList>
    </AdminPanel>
  );
}
