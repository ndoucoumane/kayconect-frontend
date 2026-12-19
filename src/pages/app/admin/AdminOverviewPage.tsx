import { useQuery } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { LineChart } from '@/components/ui/LineChart';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { routes } from '@/constants/routes';
import { AdminPanel } from '@/features/admin/components/admin-ui';
import { paymentsQuery, productsQuery, statisticsQuery } from '@/features/admin/queries';
import { chartPalette } from '@/features/analytics/chart-palette';
import { formatPrice } from '@/features/pricing/plan-offer';
import { formatDateTime, formatNumber } from '@/lib/format';
import { toApiError } from '@/services/api/api-error';

/** Stock considéré comme bas : à réapprovisionner. */
const LOW_STOCK = 5;

const sum = (values: Partial<Record<string, number>>) =>
  Object.values(values).reduce<number>((total, value) => total + (value ?? 0), 0);

const monthLabel = (month: string) =>
  new Intl.DateTimeFormat('fr-FR', { month: 'short' }).format(new Date(`${month}-01T00:00:00Z`));

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-line bg-white p-5">
      <p className="text-sm font-semibold text-steel-600">{label}</p>
      <p className="text-title-md text-ink tabular-nums">{value}</p>
      {hint && <p className="text-xs text-fg-muted">{hint}</p>}
    </div>
  );
}

function Todo({ to, label, count }: { to: string; label: string; count: number }) {
  return (
    <li>
      <Link
        to={to}
        className="flex items-center justify-between gap-3 rounded-xl border border-line px-4 py-3 focus-ring transition-colors hover:bg-mist"
      >
        <span className="text-sm font-semibold text-ink">{label}</span>
        <span className="flex items-center gap-2">
          <span
            className={
              count > 0
                ? 'rounded-full bg-warning-50 px-2.5 py-0.5 text-sm font-bold text-warning-700 tabular-nums'
                : 'text-sm text-steel-600 tabular-nums'
            }
          >
            {count}
          </span>
          <ChevronRight aria-hidden="true" className="size-4 text-steel-400" />
        </span>
      </Link>
    </li>
  );
}

export function AdminOverviewPage() {
  const statistics = useQuery(statisticsQuery());
  const products = useQuery(productsQuery());
  const pendingPayments = useQuery(paymentsQuery({ status: 'PENDING', size: 1 }));

  if (statistics.isError) {
    return (
      <ErrorState
        title="Les statistiques n’ont pas pu être chargées"
        description={toApiError(statistics.error).message}
        onRetry={() => void statistics.refetch()}
      />
    );
  }
  if (!statistics.data) {
    return (
      <div aria-busy="true" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton key={index} className="h-28 rounded-2xl" />
        ))}
      </div>
    );
  }

  const stats = statistics.data;
  const orders = stats.cardOrdersByStatus;
  const revenue12 = stats.revenueByMonth.reduce((total, point) => total + point.amount, 0);
  const lowStock = (products.data ?? []).filter(
    (product) => product.available && product.stockQuantity <= LOW_STOCK,
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile
          label="Comptes actifs"
          value={formatNumber(stats.usersByStatus.ACTIVE ?? 0)}
          hint={`${formatNumber(sum(stats.usersByStatus))} au total`}
        />
        <Tile
          label="Cartes publiées"
          value={formatNumber(stats.cardsByStatus.ACTIVE ?? 0)}
          hint={`${formatNumber(stats.scansLast30Days)} scans sur 30 jours`}
        />
        <Tile
          label="Abonnements payants"
          value={formatNumber(sum(stats.activePaidSubscriptionsByPlan))}
          hint={`${formatNumber(stats.activeTrials)} essai${stats.activeTrials > 1 ? 's' : ''} en cours`}
        />
        <Tile
          label="Chiffre d’affaires (12 mois)"
          value={formatPrice(revenue12)}
          hint="Factures moins avoirs"
        />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <AdminPanel
          id="revenu"
          title="Chiffre d’affaires mensuel"
          description={`Mis à jour le ${formatDateTime(stats.computedAt)}.`}
        >
          {revenue12 === 0 ? (
            <p className="rounded-xl bg-mist px-4 py-8 text-center text-sm text-fg-muted">
              Aucun encaissement sur les 12 derniers mois : le graphique apparaîtra avec la première
              facture.
            </p>
          ) : (
            <LineChart
              series={[
                {
                  name: 'Chiffre d’affaires',
                  color: chartPalette.series1,
                  values: stats.revenueByMonth.map((point) => point.amount),
                },
              ]}
              labels={stats.revenueByMonth.map((point) => monthLabel(point.month))}
              formatValue={(value) => formatPrice(value)}
              summary={`Chiffre d’affaires des 12 derniers mois : ${formatPrice(revenue12)} au total.`}
            />
          )}
        </AdminPanel>

        <AdminPanel id="a-traiter" title="À traiter">
          <ul className="flex flex-col gap-2">
            <Todo
              to={`${routes.admin}/commandes?statut=PENDING_PAYMENT`}
              label="Commandes en attente de règlement"
              count={orders.PENDING_PAYMENT ?? 0}
            />
            <Todo
              to={`${routes.admin}/commandes?statut=PAID`}
              label="Commandes réglées à fabriquer"
              count={orders.PAID ?? 0}
            />
            <Todo
              to={`${routes.admin}/commandes?statut=IN_PRODUCTION`}
              label="Commandes en fabrication"
              count={orders.IN_PRODUCTION ?? 0}
            />
            <Todo
              to={`${routes.admin}/paiements?statut=PENDING`}
              label="Abonnements à encaisser"
              count={pendingPayments.data?.totalElements ?? 0}
            />
            <Todo
              to={`${routes.admin}/stock`}
              label={`Supports à réapprovisionner (≤ ${LOW_STOCK})`}
              count={lowStock.length}
            />
          </ul>
        </AdminPanel>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile
          label="Organisations actives"
          value={formatNumber(stats.organizationsByStatus.ACTIVE ?? 0)}
          hint={`${formatNumber(stats.organizationsByStatus.SUSPENDED ?? 0)} suspendue(s)`}
        />
        <Tile
          label="Cartes suspendues"
          value={formatNumber(stats.cardsByStatus.SUSPENDED ?? 0)}
          hint={`${formatNumber(stats.cardsByStatus.DRAFT ?? 0)} brouillon(s)`}
        />
        <Tile label="Puces NFC actives" value={formatNumber(stats.activeNfcChips)} />
        <Tile
          label="Commandes livrées"
          value={formatNumber(orders.DELIVERED ?? 0)}
          hint={`${formatNumber(sum(orders))} commande(s) au total`}
        />
      </div>
    </div>
  );
}
