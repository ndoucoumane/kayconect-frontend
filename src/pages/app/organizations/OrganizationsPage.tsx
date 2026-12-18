import { useQuery } from '@tanstack/react-query';
import { Building2, ChevronRight, Mail, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Skeleton } from '@/components/ui/Spinner';
import { EmptyState, ErrorState } from '@/components/ui/StatePanel';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { isDemoMode } from '@/features/auth/api';
import { OrganizationForm } from '@/features/organizations/components/OrganizationForm';
import { OrganizationLogo } from '@/features/organizations/components/OrganizationLogo';
import { roleMeta } from '@/features/organizations/permissions';
import {
  myInvitationsQuery,
  organizationsQuery,
  useAcceptInvitation,
  useCreateOrganization,
  useDeclineInvitation,
} from '@/features/organizations/queries';
import { formatLongDate } from '@/lib/format';
import { toApiError } from '@/services/api/api-error';
import type { Invitation } from '@/types/organization';

function PendingInvitation({ invitation }: { invitation: Invitation }) {
  const navigate = useNavigate();
  const accept = useAcceptInvitation();
  const decline = useDeclineInvitation();
  const [error, setError] = useState<string | null>(null);
  return (
    <li className="flex flex-wrap items-center gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-5">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600">
        <Mail aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-ink">{invitation.organizationName}</p>
        <p className="text-sm text-steel-600">
          {invitation.invitedBy ? `${invitation.invitedBy} vous invite` : 'Invitation'} comme{' '}
          {roleMeta[invitation.role].label.toLowerCase()} · valable jusqu’au{' '}
          {formatLongDate(invitation.expiresAt)}
        </p>
        {error && <p className="mt-1 text-sm text-danger-700">{error}</p>}
      </div>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          loading={decline.isPending}
          onClick={() =>
            decline.mutate(invitation.id, {
              onError: (failure) => setError(toApiError(failure).message),
            })
          }
        >
          Refuser
        </Button>
        <Button
          size="sm"
          loading={accept.isPending}
          onClick={() =>
            accept.mutate(invitation.id, {
              onSuccess: () => navigate(routes.appOrganization(invitation.organizationId)),
              onError: (failure) => setError(toApiError(failure).message),
            })
          }
        >
          Rejoindre
        </Button>
      </div>
    </li>
  );
}

/** Espace entreprise : mes organisations, invitations reçues et création d'une organisation. */
export function OrganizationsPage() {
  const navigate = useNavigate();
  const organizations = useQuery(organizationsQuery());
  const invitations = useQuery(myInvitationsQuery());
  const create = useCreateOrganization();
  const [creating, setCreating] = useState(false);
  const list = organizations.data?.content ?? [];

  return (
    <div className="flex flex-col gap-8">
      <title>{`Entreprise — ${brand.name}`}</title>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Eyebrow>Entreprise</Eyebrow>
            {isDemoMode && <Badge tone="warning">Démonstration</Badge>}
          </div>
          <Heading as="h1" size="lg">
            Vos organisations
          </Heading>
          <p className="max-w-2xl text-fg-muted">
            Gérez les cartes de vos collaborateurs, leurs rôles, vos services et le design commun de
            l’entreprise.
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus aria-hidden="true" />
          Créer une organisation
        </Button>
      </header>

      {(invitations.data ?? []).length > 0 && (
        <section aria-labelledby="invitations-recues" className="flex flex-col gap-3">
          <h2 id="invitations-recues" className="text-title-sm text-ink">
            Invitations reçues
          </h2>
          <ul className="flex flex-col gap-3">
            {invitations.data!.map((invitation) => (
              <PendingInvitation key={invitation.id} invitation={invitation} />
            ))}
          </ul>
        </section>
      )}

      {organizations.isError ? (
        <ErrorState
          title="Vos organisations n’ont pas pu être chargées"
          onRetry={() => void organizations.refetch()}
        />
      ) : !organizations.data ? (
        <Skeleton className="h-40 rounded-2xl" />
      ) : list.length === 0 ? (
        <EmptyState
          icon={<Building2 />}
          title="Aucune organisation pour le moment"
          description="Créez l’espace de votre entreprise pour équiper vos collaborateurs de cartes cohérentes, ou acceptez une invitation reçue par email."
          action={
            <Button onClick={() => setCreating(true)}>
              <Plus aria-hidden="true" />
              Créer une organisation
            </Button>
          }
          className="bg-white"
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {list.map((organization) => (
            <li key={organization.id} className="min-w-0">
              <Link
                to={routes.appOrganization(organization.id)}
                className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 focus-ring transition-colors hover:border-line-strong"
              >
                <OrganizationLogo organization={organization} className="size-12" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold text-ink">{organization.name}</span>
                  <span className="mt-1 flex flex-wrap gap-1.5">
                    <Badge tone={roleMeta[organization.myRole].tone}>
                      {roleMeta[organization.myRole].label}
                    </Badge>
                    {organization.status !== 'ACTIVE' && (
                      <Badge tone="warning">
                        {organization.status === 'SUSPENDED' ? 'Suspendue' : 'Archivée'}
                      </Badge>
                    )}
                  </span>
                </span>
                <ChevronRight aria-hidden="true" className="size-5 text-steel-400" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {creating && (
        <Dialog
          open
          onClose={() => setCreating(false)}
          title="Créer une organisation"
          description="Vous en serez le propriétaire. Les informations légales sont facultatives et reprises sur vos factures."
          size="lg"
        >
          {create.isError && <Alert tone="danger">{toApiError(create.error).message}</Alert>}
          <OrganizationForm
            submitLabel="Créer l’organisation"
            onSubmit={async (input) => {
              const organization = await create.mutateAsync(input);
              setCreating(false);
              navigate(routes.appOrganization(organization.id));
            }}
          />
        </Dialog>
      )}
    </div>
  );
}
