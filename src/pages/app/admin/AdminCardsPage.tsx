import { useQuery } from '@tanstack/react-query';
import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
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
import { cardsQuery, useAdminAction } from '@/features/admin/queries';
import { CardStatusBadge } from '@/features/cards/components/CardStatusBadge';
import { cardStatusMeta } from '@/features/cards/card-status';
import { formatLongDate } from '@/lib/format';
import type { PlatformCard } from '@/types/admin';
import type { CardStatus } from '@/types/card';

type Action = { kind: 'suspend' | 'reactivate'; card: PlatformCard };

function CardDialog({ action, onClose }: { action: Action; onClose: () => void }) {
  const { kind, card } = action;
  const mutation = useAdminAction((reason: string | undefined) =>
    adminService.cardAction(card.id, kind, reason),
  );
  return (
    <ActionDialog
      title={kind === 'suspend' ? 'Suspendre la carte' : 'Lever la suspension'}
      description={
        kind === 'suspend'
          ? `« ${card.label} » n’est plus visible en ligne : son QR Code et sa puce NFC mènent à une page indisponible. Seule l’administration peut lever cette suspension.`
          : `« ${card.label} » est de nouveau publiée à son adresse permanente.`
      }
      confirmLabel={kind === 'suspend' ? 'Suspendre la carte' : 'Lever la suspension'}
      tone={kind === 'suspend' ? 'danger' : 'default'}
      reasonLabel={kind === 'suspend' ? 'Motif (abus, contenu interdit…)' : 'Motif'}
      onClose={onClose}
      onConfirm={(reason) => mutation.mutate(reason, { onSuccess: onClose })}
      pending={mutation.isPending}
      error={mutation.error}
    />
  );
}

export function AdminCardsPage() {
  const list = useListParams();
  const query = list.get('q');
  const status = list.get('statut') as CardStatus | undefined;
  const cards = useQuery(cardsQuery({ query, status, page: list.page }));
  const [action, setAction] = useState<Action | null>(null);

  return (
    <AdminPanel
      id="cartes"
      title="Cartes numériques"
      description="Toutes les cartes des clients. Suspendez une carte en cas d’abus : elle n’est plus publiée, même si son titulaire la republie."
    >
      <AdminFilters>
        <SearchField
          label="Rechercher une carte"
          placeholder="Identifiant public ou alias exact"
          initial={query}
          onSearch={(value) => list.update({ q: value })}
        />
        <Select
          aria-label="Filtrer par statut"
          value={status ?? ''}
          onChange={(event) => list.update({ statut: event.target.value || undefined })}
        >
          <option value="">Tous les statuts</option>
          {Object.entries(cardStatusMeta).map(([value, meta]) => (
            <option key={value} value={value}>
              {meta.label}
            </option>
          ))}
        </Select>
      </AdminFilters>

      <PagedList
        query={cards}
        label={['carte', 'cartes']}
        emptyTitle="Aucune carte"
        emptyDescription="Aucune carte ne correspond à la recherche."
        onPage={list.setPage}
      >
        {(rows) => (
          <AdminTable<PlatformCard>
            caption="Cartes numériques"
            rows={rows}
            rowKey={(card) => card.id}
            columns={[
              {
                header: 'Carte',
                cell: (card) => (
                  <div className="flex flex-col">
                    <span className="font-semibold text-ink">{card.label}</span>
                    <a
                      href={card.permanentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-fit items-center gap-1 rounded-sm text-xs text-accent focus-ring hover:underline"
                    >
                      {card.alias ?? card.publicId}
                      <ExternalLink aria-hidden="true" className="size-3" />
                      <span className="sr-only">(nouvel onglet)</span>
                    </a>
                  </div>
                ),
              },
              {
                header: 'Titulaire',
                cell: (card) =>
                  card.organizationId ? (
                    <span>
                      Entreprise <ShortId id={card.organizationId} />
                    </span>
                  ) : (
                    <ShortId id={card.holderUserId} />
                  ),
              },
              { header: 'Créée le', cell: (card) => formatLongDate(card.createdAt) },
              {
                header: 'Statut',
                cell: (card) => (
                  <span className="flex flex-wrap items-center gap-1.5">
                    <CardStatusBadge status={card.status} />
                    {card.platformSuspendedAt && <Badge tone="danger">Par KayConnect</Badge>}
                  </span>
                ),
              },
              {
                header: 'Actions',
                cell: (card) =>
                  card.platformSuspendedAt ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setAction({ kind: 'reactivate', card })}
                    >
                      Lever la suspension
                    </Button>
                  ) : card.status === 'ACTIVE' || card.status === 'SUSPENDED' ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setAction({ kind: 'suspend', card })}
                    >
                      Suspendre
                    </Button>
                  ) : null,
              },
            ]}
          />
        )}
      </PagedList>

      {action && <CardDialog action={action} onClose={() => setAction(null)} />}
    </AdminPanel>
  );
}
