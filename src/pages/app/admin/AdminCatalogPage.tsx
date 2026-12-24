import { useQuery } from '@tanstack/react-query';
import { PencilLine } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { adminService } from '@/features/admin/api';
import { ActionDialog, AdminPanel, AdminTable } from '@/features/admin/components/admin-ui';
import { deliveryZonesQuery, productsQuery, useAdminAction } from '@/features/admin/queries';
import { technologyLabels } from '@/features/physical-cards/labels';
import { formatPrice } from '@/features/pricing/plan-offer';
import { toApiError } from '@/services/api/api-error';
import type { PlatformCardProduct, PlatformDeliveryZone } from '@/types/admin';

const parseWhole = (value: string) => (/^-?\d+$/.test(value.trim()) ? Number(value) : NaN);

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
  { kind: 'product'; product: PlatformCardProduct } | { kind: 'zone'; zone: PlatformDeliveryZone };

/** Catalogue des supports (prix, disponibilité ; stock illimité) et zones de livraison. */
export function AdminCatalogPage() {
  const products = useQuery(productsQuery());
  const zones = useQuery(deliveryZonesQuery());
  const [editing, setEditing] = useState<Editing | null>(null);
  const close = () => setEditing(null);

  return (
    <div className="flex flex-col gap-6">
      <AdminPanel
        id="supports"
        title="Supports"
        description="Stock illimité : un support proposé se commande toujours. Retirez-le du catalogue pour arrêter sa vente."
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
            caption="Supports"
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

      {editing?.kind === 'product' && <ProductDialog product={editing.product} onClose={close} />}
      {editing?.kind === 'zone' && <ZoneDialog zone={editing.zone} onClose={close} />}
    </div>
  );
}
