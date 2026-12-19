import { useQuery } from '@tanstack/react-query';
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
} from '@/features/admin/components/admin-ui';
import { useListParams } from '@/features/admin/use-list-params';
import { organizationStatusMeta } from '@/features/admin/labels';
import { organizationsQuery, useAdminAction } from '@/features/admin/queries';
import { formatLongDate } from '@/lib/format';
import type { PlatformOrganization } from '@/types/admin';
import type { OrganizationStatus } from '@/types/organization';

type Action = { kind: 'suspend' | 'reactivate'; organization: PlatformOrganization };

function OrganizationDialog({ action, onClose }: { action: Action; onClose: () => void }) {
  const { kind, organization } = action;
  const mutation = useAdminAction((reason: string | undefined) =>
    adminService.organizationAction(organization.id, kind, reason),
  );
  return (
    <ActionDialog
      title={kind === 'suspend' ? 'Suspendre l’organisation' : 'Réactiver l’organisation'}
      description={
        kind === 'suspend'
          ? `${organization.name} passe en lecture seule pour tous ses membres et ses cartes d’entreprise ne sont plus publiées.`
          : `${organization.name} retrouve l’usage complet de son espace et ses cartes sont de nouveau publiées.`
      }
      confirmLabel={kind === 'suspend' ? 'Suspendre' : 'Réactiver'}
      tone={kind === 'suspend' ? 'danger' : 'default'}
      onClose={onClose}
      onConfirm={(reason) => mutation.mutate(reason, { onSuccess: onClose })}
      pending={mutation.isPending}
      error={mutation.error}
    />
  );
}

export function AdminOrganizationsPage() {
  const list = useListParams();
  const query = list.get('q');
  const status = list.get('statut') as OrganizationStatus | undefined;
  const organizations = useQuery(organizationsQuery({ query, status, page: list.page }));
  const [action, setAction] = useState<Action | null>(null);

  return (
    <AdminPanel
      id="organisations"
      title="Organisations"
      description="Entreprises clientes et leurs espaces collaborateurs."
    >
      <AdminFilters>
        <SearchField
          label="Rechercher une organisation"
          placeholder="Nom, raison sociale ou identifiant"
          initial={query}
          onSearch={(value) => list.update({ q: value })}
        />
        <Select
          aria-label="Filtrer par statut"
          value={status ?? ''}
          onChange={(event) => list.update({ statut: event.target.value || undefined })}
        >
          <option value="">Tous les statuts</option>
          {Object.entries(organizationStatusMeta).map(([value, meta]) => (
            <option key={value} value={value}>
              {meta.label}
            </option>
          ))}
        </Select>
      </AdminFilters>

      <PagedList
        query={organizations}
        label={['organisation', 'organisations']}
        emptyTitle="Aucune organisation"
        emptyDescription="Aucune organisation ne correspond à la recherche."
        onPage={list.setPage}
      >
        {(rows) => (
          <AdminTable<PlatformOrganization>
            caption="Organisations"
            rows={rows}
            rowKey={(organization) => organization.id}
            columns={[
              {
                header: 'Organisation',
                cell: (organization) => (
                  <div className="flex flex-col">
                    <span className="font-semibold text-ink">{organization.name}</span>
                    <span className="text-xs text-steel-600">
                      {organization.legalName ?? organization.slug}
                    </span>
                  </div>
                ),
              },
              {
                header: 'Contact',
                cell: (organization) =>
                  [organization.email, organization.city].filter(Boolean).join(' · ') || '—',
              },
              {
                header: 'Créée le',
                cell: (organization) => formatLongDate(organization.createdAt),
              },
              {
                header: 'Statut',
                cell: (organization) => (
                  <Badge tone={organizationStatusMeta[organization.status].tone}>
                    {organizationStatusMeta[organization.status].label}
                  </Badge>
                ),
              },
              {
                header: 'Actions',
                cell: (organization) =>
                  organization.status === 'ACTIVE' ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setAction({ kind: 'suspend', organization })}
                    >
                      Suspendre
                    </Button>
                  ) : organization.status === 'SUSPENDED' ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setAction({ kind: 'reactivate', organization })}
                    >
                      Réactiver
                    </Button>
                  ) : null,
              },
            ]}
          />
        )}
      </PagedList>

      {action && <OrganizationDialog action={action} onClose={() => setAction(null)} />}
    </AdminPanel>
  );
}
