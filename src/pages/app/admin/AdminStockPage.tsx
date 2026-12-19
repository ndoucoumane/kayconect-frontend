import { useQuery } from '@tanstack/react-query';
import { History, PackagePlus, PencilLine } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { adminService } from '@/features/admin/api';
import {
  ActionDialog,
  AdminPanel,
  AdminTable,
  PagedList,
} from '@/features/admin/components/admin-ui';
import { stockMovementLabels } from '@/features/admin/labels';
import {
  deliveryZonesQuery,
  productsQuery,
  stockMovementsQuery,
  useAdminAction,
} from '@/features/admin/queries';
import { technologyLabels } from '@/features/physical-cards/labels';
import { formatPrice } from '@/features/pricing/plan-offer';
import { formatDateTime, formatNumber } from '@/lib/format';
import { toApiError } from '@/services/api/api-error';
import type { PlatformCardProduct, PlatformDeliveryZone, StockMovement } from '@/types/admin';

const parseWhole = (value: string) => (/^-?\d+$/.test(value.trim()) ? Number(value) : NaN);

function StockDialog({ product, onClose }: { product: PlatformCardProduct; onClose: () => void }) {
  const [kind, setKind] = useState<'RESTOCK' | 'ADJUSTMENT'>('RESTOCK');
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState<string>();
  const mutation = useAdminAction((note: string | undefined) =>
    adminService.recordStockMovement(product.code, { kind, quantity: parseWhole(quantity), note }),
  );

  const confirm = (note: string | undefined) => {
    const value = parseWhole(quantity);
    if (Number.isNaN(value) || value === 0) {
      setError('Indiquez un nombre entier différent de 0.');
      return;
    }
    if (kind === 'RESTOCK' && value < 0) {
      setError('Une entrée en stock est positive ; pour retirer, choisissez « Correction ».');
      return;
    }
    if (product.stockQuantity + value < 0) {
      setError(`Le stock ne peut pas devenir négatif (stock actuel : ${product.stockQuantity}).`);
      return;
    }
    setError(undefined);
    mutation.mutate(note, { onSuccess: onClose });
  };

  const value = parseWhole(quantity);
  return (
    <ActionDialog
      title={`Stock — ${product.name}`}
      description={`Stock actuel : ${formatNumber(product.stockQuantity)}. Les commandes réservent leurs supports automatiquement.`}
      confirmLabel="Enregistrer"
      reasonLabel="Note"
      onClose={onClose}
      onConfirm={confirm}
      pending={mutation.isPending}
      error={mutation.error}
      extra={
        <>
          <SegmentedControl
            label="Type de mouvement"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'RESTOCK', label: 'Entrée en stock' },
              { value: 'ADJUSTMENT', label: 'Correction d’inventaire' },
            ]}
          />
          <FormField
            label="Quantité"
            required
            error={error}
            hint={
              kind === 'RESTOCK'
                ? 'Nombre de cartes reçues, par exemple 50.'
                : 'Positif pour ajouter, négatif pour retirer (carte abîmée, perte…).'
            }
          >
            {(field) => (
              <Input
                {...field}
                inputMode="numeric"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            )}
          </FormField>
          {!Number.isNaN(value) && value !== 0 && (
            <p className="text-sm text-steel-600">
              Nouveau stock : <strong>{formatNumber(product.stockQuantity + value)}</strong>
            </p>
          )}
        </>
      }
    />
  );
}

function ProductDialog({
  product,
  onClose,
}: {
  product: PlatformCardProduct;
  onClose: () => void;
}) {
  const [name, setName] = useState(product.name);
  const [description, setDescription] = useState(product.description ?? '');
  const [price, setPrice] = useState(String(product.unitPrice));
  const [available, setAvailable] = useState(product.available);
  const [error, setError] = useState<string>();
  const mutation = useAdminAction(() =>
    adminService.updateProduct(product.code, {
      name: name.trim(),
      description: description.trim() || undefined,
      unitPrice: parseWhole(price),
      available,
      displayOrder: product.displayOrder,
    }),
  );

  const confirm = () => {
    const value = parseWhole(price);
    if (!name.trim()) return setError('Indiquez le nom du support.');
    if (Number.isNaN(value) || value < 0) return setError('Prix en F CFA, nombre entier positif.');
    setError(undefined);
    mutation.mutate(undefined, { onSuccess: onClose });
  };

  return (
    <ActionDialog
      title={`Modifier — ${product.name}`}
      description="Le nouveau prix s’applique aux prochaines commandes ; les commandes passées ne changent pas."
      confirmLabel="Enregistrer"
      withReason={false}
      onClose={onClose}
      onConfirm={confirm}
      pending={mutation.isPending}
      error={mutation.error}
      extra={
        <>
          {error && <p className="text-sm font-semibold text-danger-700">{error}</p>}
          <FormField label="Nom" required>
            {(field) => (
              <Input
                {...field}
                value={name}
                maxLength={100}
                onChange={(e) => setName(e.target.value)}
              />
            )}
          </FormField>
          <FormField label="Description" optional>
            {(field) => (
              <Textarea
                {...field}
                rows={3}
                maxLength={500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            )}
          </FormField>
          <FormField label="Prix unitaire (F CFA, TTC)" required>
            {(field) => (
              <Input
                {...field}
                inputMode="numeric"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            )}
          </FormField>
          <Switch
            checked={available}
            onCheckedChange={setAvailable}
            label="Proposé à la commande"
            description="Désactivé : le support n’apparaît plus dans le catalogue."
          />
        </>
      }
    />
  );
}

function MovementsDialog({
  product,
  onClose,
}: {
  product: PlatformCardProduct;
  onClose: () => void;
}) {
  const [page, setPage] = useState(0);
  const movements = useQuery(stockMovementsQuery(product.code, { page, size: 10 }));
  return (
    <Dialog open onClose={onClose} title={`Mouvements de stock — ${product.name}`} size="lg">
      <PagedList
        query={movements}
        label={['mouvement', 'mouvements']}
        emptyTitle="Aucun mouvement"
        emptyDescription="Les entrées, corrections et réservations apparaîtront ici."
        onPage={setPage}
      >
        {(rows) => (
          <AdminTable<StockMovement>
            caption="Mouvements de stock"
            rows={rows}
            rowKey={(movement) => movement.id}
            columns={[
              { header: 'Date', cell: (movement) => formatDateTime(movement.occurredAt) },
              { header: 'Type', cell: (movement) => stockMovementLabels[movement.kind] },
              {
                header: 'Variation',
                className: 'text-right tabular-nums',
                cell: (movement) =>
                  movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity,
              },
              {
                header: 'Stock après',
                className: 'text-right tabular-nums',
                cell: (movement) => movement.stockAfter,
              },
              { header: 'Note', cell: (movement) => movement.note ?? '—' },
            ]}
          />
        )}
      </PagedList>
    </Dialog>
  );
}

function ZoneDialog({ zone, onClose }: { zone: PlatformDeliveryZone; onClose: () => void }) {
  const [name, setName] = useState(zone.name);
  const [fee, setFee] = useState(String(zone.fee));
  const [available, setAvailable] = useState(zone.available);
  const [error, setError] = useState<string>();
  const mutation = useAdminAction(() =>
    adminService.updateDeliveryZone(zone.code, {
      name: name.trim(),
      fee: parseWhole(fee),
      available,
      displayOrder: zone.displayOrder,
    }),
  );
  const confirm = () => {
    const value = parseWhole(fee);
    if (!name.trim()) return setError('Indiquez le nom de la zone.');
    if (Number.isNaN(value) || value < 0) return setError('Frais en F CFA, nombre entier positif.');
    setError(undefined);
    mutation.mutate(undefined, { onSuccess: onClose });
  };
  return (
    <ActionDialog
      title={`Zone de livraison — ${zone.name}`}
      description="Les frais s’appliquent aux prochaines commandes livrées dans cette zone."
      confirmLabel="Enregistrer"
      withReason={false}
      onClose={onClose}
      onConfirm={confirm}
      pending={mutation.isPending}
      error={mutation.error}
      extra={
        <>
          {error && <p className="text-sm font-semibold text-danger-700">{error}</p>}
          <FormField label="Nom" required>
            {(field) => (
              <Input
                {...field}
                value={name}
                maxLength={100}
                onChange={(e) => setName(e.target.value)}
              />
            )}
          </FormField>
          <FormField label="Frais de livraison (F CFA)" required>
            {(field) => (
              <Input
                {...field}
                inputMode="numeric"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
              />
            )}
          </FormField>
          <Switch checked={available} onCheckedChange={setAvailable} label="Zone proposée" />
        </>
      }
    />
  );
}

type Editing =
  | { kind: 'stock' | 'product' | 'movements'; product: PlatformCardProduct }
  | { kind: 'zone'; zone: PlatformDeliveryZone };

export function AdminStockPage() {
  const products = useQuery(productsQuery());
  const zones = useQuery(deliveryZonesQuery());
  const [editing, setEditing] = useState<Editing | null>(null);
  const close = () => setEditing(null);

  return (
    <div className="flex flex-col gap-6">
      <AdminPanel
        id="supports"
        title="Supports et stock"
        description="Un support sans stock s’affiche « Bientôt disponible » et ne peut pas être commandé."
      >
        {products.isError ? (
          <ErrorState
            title="Le catalogue n’a pas pu être chargé"
            description={toApiError(products.error).message}
            onRetry={() => void products.refetch()}
          />
        ) : !products.data ? (
          <Skeleton className="h-64 rounded-xl" />
        ) : (
          <AdminTable<PlatformCardProduct>
            caption="Supports et stock"
            rows={products.data}
            rowKey={(product) => product.code}
            columns={[
              {
                header: 'Support',
                cell: (product) => (
                  <div className="flex flex-col">
                    <span className="font-semibold text-ink">{product.name}</span>
                    <span className="text-xs text-steel-600">
                      {product.code} · {technologyLabels[product.technology]}
                    </span>
                  </div>
                ),
              },
              {
                header: 'Prix',
                className: 'tabular-nums',
                cell: (product) => formatPrice(product.unitPrice, product.currency),
              },
              {
                header: 'Stock',
                className: 'tabular-nums',
                cell: (product) => (
                  <span className="flex items-center gap-2">
                    <strong className="text-ink">{formatNumber(product.stockQuantity)}</strong>
                    {product.stockQuantity === 0 && <Badge tone="danger">Rupture</Badge>}
                  </span>
                ),
              },
              {
                header: 'Catalogue',
                cell: (product) =>
                  product.available ? (
                    <Badge tone="success">Proposé</Badge>
                  ) : (
                    <Badge tone="muted">Retiré</Badge>
                  ),
              },
              {
                header: 'Actions',
                cell: (product) => (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => setEditing({ kind: 'stock', product })}>
                      <PackagePlus aria-hidden="true" />
                      Stock
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setEditing({ kind: 'movements', product })}
                      aria-label={`Mouvements de stock — ${product.name}`}
                    >
                      <History aria-hidden="true" />
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setEditing({ kind: 'product', product })}
                      aria-label={`Modifier — ${product.name}`}
                    >
                      <PencilLine aria-hidden="true" />
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        )}
      </AdminPanel>

      <AdminPanel
        id="zones"
        title="Zones de livraison"
        description="Le retrait reste gratuit ; une zone retirée n’est plus proposée à la commande."
      >
        {zones.isError ? (
          <ErrorState
            title="Les zones n’ont pas pu être chargées"
            onRetry={() => void zones.refetch()}
          />
        ) : !zones.data ? (
          <Skeleton className="h-32 rounded-xl" />
        ) : (
          <AdminTable<PlatformDeliveryZone>
            caption="Zones de livraison"
            rows={zones.data}
            rowKey={(zone) => zone.code}
            columns={[
              {
                header: 'Zone',
                cell: (zone) => <span className="font-semibold">{zone.name}</span>,
              },
              {
                header: 'Frais',
                className: 'tabular-nums',
                cell: (zone) => formatPrice(zone.fee, zone.currency),
              },
              {
                header: 'Statut',
                cell: (zone) =>
                  zone.available ? (
                    <Badge tone="success">Proposée</Badge>
                  ) : (
                    <Badge tone="muted">Retirée</Badge>
                  ),
              },
              {
                header: 'Actions',
                cell: (zone) => (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setEditing({ kind: 'zone', zone })}
                  >
                    <PencilLine aria-hidden="true" />
                    Modifier
                  </Button>
                ),
              },
            ]}
          />
        )}
      </AdminPanel>

      {editing?.kind === 'stock' && <StockDialog product={editing.product} onClose={close} />}
      {editing?.kind === 'product' && <ProductDialog product={editing.product} onClose={close} />}
      {editing?.kind === 'movements' && (
        <MovementsDialog product={editing.product} onClose={close} />
      )}
      {editing?.kind === 'zone' && <ZoneDialog zone={editing.zone} onClose={close} />}
    </div>
  );
}
