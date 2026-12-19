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
import { accountStatusMeta, platformRoleLabels } from '@/features/admin/labels';
import { usersQuery, useAdminAction } from '@/features/admin/queries';
import { useAuth } from '@/features/auth/session/use-auth';
import { formatLongDate, formatPhone } from '@/lib/format';
import type { PlatformRole, PlatformUser } from '@/types/admin';
import type { AccountStatus } from '@/types/auth';

type Action = {
  kind: 'suspend' | 'reactivate' | 'deactivate' | 'role';
  user: PlatformUser;
};

const fullName = (user: PlatformUser) => `${user.firstName} ${user.lastName}`.trim();

const dialogs: Record<
  Action['kind'],
  (user: PlatformUser) => {
    title: string;
    description: string;
    confirmLabel: string;
    tone: 'default' | 'danger';
  }
> = {
  suspend: (user) => ({
    title: 'Suspendre le compte',
    description: `${fullName(user)} ne pourra plus se connecter et ses sessions sont fermées. Ses cartes restent en ligne. Le compte peut être réactivé.`,
    confirmLabel: 'Suspendre',
    tone: 'danger',
  }),
  reactivate: (user) => ({
    title: 'Réactiver le compte',
    description: `${fullName(user)} pourra de nouveau se connecter.`,
    confirmLabel: 'Réactiver',
    tone: 'default',
  }),
  deactivate: (user) => ({
    title: 'Désactiver le compte',
    description: `Le compte de ${fullName(user)} est fermé ; ses données sont conservées et il peut être réactivé plus tard.`,
    confirmLabel: 'Désactiver',
    tone: 'danger',
  }),
  role: (user) =>
    user.platformRole === 'SUPER_ADMIN'
      ? {
          title: 'Retirer le rôle administrateur',
          description: `${fullName(user)} n’aura plus accès à l’administration.`,
          confirmLabel: 'Retirer le rôle',
          tone: 'danger',
        }
      : {
          title: 'Nommer administrateur',
          description: `${fullName(user)} aura accès à toute l’administration : commandes, paiements, comptes et cartes de tous les clients.`,
          confirmLabel: 'Nommer administrateur',
          tone: 'danger',
        },
};

function UserDialog({ action, onClose }: { action: Action; onClose: () => void }) {
  const { kind, user } = action;
  const mutation = useAdminAction((reason: string | undefined) => {
    if (kind === 'role') {
      const next: PlatformRole = user.platformRole === 'SUPER_ADMIN' ? 'NONE' : 'SUPER_ADMIN';
      return adminService.changeRole(user.id, next, reason);
    }
    return adminService.userAction(user.id, kind, reason);
  });
  return (
    <ActionDialog
      {...dialogs[kind](user)}
      onClose={onClose}
      onConfirm={(reason) => mutation.mutate(reason, { onSuccess: onClose })}
      pending={mutation.isPending}
      error={mutation.error}
    />
  );
}

function UserActions({ user, onAction }: { user: PlatformUser; onAction: (a: Action) => void }) {
  const act = (kind: Action['kind']) => () => onAction({ kind, user });
  return (
    <div className="flex flex-wrap gap-2">
      {user.status === 'ACTIVE' && (
        <Button size="sm" variant="secondary" onClick={act('suspend')}>
          Suspendre
        </Button>
      )}
      {(user.status === 'SUSPENDED' || user.status === 'DEACTIVATED') && (
        <Button size="sm" variant="secondary" onClick={act('reactivate')}>
          Réactiver
        </Button>
      )}
      {user.status !== 'DEACTIVATED' && (
        <Button size="sm" variant="ghost" onClick={act('deactivate')}>
          Désactiver
        </Button>
      )}
      {user.status === 'ACTIVE' && (
        <Button size="sm" variant="ghost" onClick={act('role')}>
          {user.platformRole === 'SUPER_ADMIN' ? 'Retirer admin' : 'Nommer admin'}
        </Button>
      )}
    </div>
  );
}

export function AdminUsersPage() {
  const { account } = useAuth();
  const list = useListParams();
  const query = list.get('q');
  const status = list.get('statut') as AccountStatus | undefined;
  const platformRole = list.get('role') as PlatformRole | undefined;
  const users = useQuery(usersQuery({ query, status, platformRole, page: list.page }));
  const [action, setAction] = useState<Action | null>(null);

  return (
    <AdminPanel
      id="utilisateurs"
      title="Utilisateurs"
      description="Tous les comptes inscrits. Chaque action est enregistrée avec son motif dans le journal d’audit."
    >
      <AdminFilters>
        <SearchField
          label="Rechercher un utilisateur"
          placeholder="Nom, prénom ou email"
          initial={query}
          onSearch={(value) => list.update({ q: value })}
        />
        <Select
          aria-label="Filtrer par statut"
          value={status ?? ''}
          onChange={(event) => list.update({ statut: event.target.value || undefined })}
        >
          <option value="">Tous les statuts</option>
          {Object.entries(accountStatusMeta).map(([value, meta]) => (
            <option key={value} value={value}>
              {meta.label}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filtrer par rôle"
          value={platformRole ?? ''}
          onChange={(event) => list.update({ role: event.target.value || undefined })}
        >
          <option value="">Tous les rôles</option>
          {Object.entries(platformRoleLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </AdminFilters>

      <PagedList
        query={users}
        label={['utilisateur', 'utilisateurs']}
        emptyTitle="Aucun utilisateur"
        emptyDescription="Aucun compte ne correspond à la recherche."
        onPage={list.setPage}
      >
        {(rows) => (
          <AdminTable<PlatformUser>
            caption="Utilisateurs"
            rows={rows}
            rowKey={(user) => user.id}
            columns={[
              {
                header: 'Nom',
                cell: (user) => (
                  <div className="flex flex-col">
                    <span className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                      {fullName(user)}
                      {user.platformRole === 'SUPER_ADMIN' && (
                        <Badge tone="brand">Administrateur</Badge>
                      )}
                    </span>
                    <span className="text-xs text-steel-600">{user.email}</span>
                  </div>
                ),
              },
              {
                header: 'Téléphone',
                cell: (user) => (user.phone ? formatPhone(user.phone) : '—'),
              },
              { header: 'Inscrit le', cell: (user) => formatLongDate(user.createdAt) },
              {
                header: 'Statut',
                cell: (user) => (
                  <Badge tone={accountStatusMeta[user.status].tone}>
                    {accountStatusMeta[user.status].label}
                  </Badge>
                ),
              },
              {
                header: 'Actions',
                cell: (user) =>
                  user.id === account?.id ? (
                    <span className="text-xs text-steel-600">Votre compte</span>
                  ) : (
                    <UserActions user={user} onAction={setAction} />
                  ),
              },
            ]}
          />
        )}
      </PagedList>

      {action && <UserDialog action={action} onClose={() => setAction(null)} />}
    </AdminPanel>
  );
}
