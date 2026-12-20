import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, NavLink, Outlet, useParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { OrganizationLogo } from '@/features/organizations/components/OrganizationLogo';
import { can, roleMeta } from '@/features/organizations/permissions';
import type { OrganizationContext } from '@/features/organizations/organization-context';
import { organizationQuery } from '@/features/organizations/queries';
import { cn } from '@/lib/cn';
import { toApiError } from '@/services/api/api-error';
import type { Permission } from '@/types/organization';

/** Onglets de l'espace d'une organisation, affichés selon les permissions du rôle. */
const tabs: { path: string; label: string; permission: Permission }[] = [
  { path: '', label: 'Vue d’ensemble', permission: 'ORGANIZATION_READ' },
  { path: 'membres', label: 'Membres', permission: 'MEMBER_READ' },
  { path: 'services', label: 'Services', permission: 'MEMBER_READ' },
  { path: 'cartes', label: 'Cartes', permission: 'ORGANIZATION_READ' },
  { path: 'contacts', label: 'Contacts', permission: 'CONTACTS_COLLECT' },
  { path: 'design', label: 'Design', permission: 'ORGANIZATION_READ' },
  { path: 'abonnement', label: 'Abonnement', permission: 'BILLING_MANAGE' },
  { path: 'parametres', label: 'Paramètres', permission: 'ORGANIZATION_READ' },
];

export function OrganizationLayout() {
  const { orgId = '' } = useParams();
  const organization = useQuery(organizationQuery(orgId));

  if (organization.isError) {
    const status = toApiError(organization.error).status;
    return (
      <ErrorState
        title={
          status === 404 || status === 403
            ? 'Organisation introuvable'
            : 'L’organisation n’a pas pu être chargée'
        }
        description={
          status === 404 || status === 403
            ? 'Vous n’en êtes peut-être pas, ou plus, membre.'
            : undefined
        }
        onRetry={status === 404 || status === 403 ? undefined : () => void organization.refetch()}
      />
    );
  }
  if (!organization.data) {
    return (
      <div aria-busy="true" className="flex flex-col gap-6">
        <Skeleton className="h-20 w-96" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  const org = organization.data;
  // Suspendue par KayConnect ou archivée : lecture seule pour tous les membres.
  const readOnly = org.status !== 'ACTIVE';
  const base = routes.appOrganization(org.id);

  return (
    <div className="flex flex-col gap-6">
      <title>{`${org.name} — ${brand.name}`}</title>
      <Link
        to={routes.appOrganizations}
        className="flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-steel-600 focus-ring hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Organisations
      </Link>
      <header className="flex flex-wrap items-center gap-4">
        <OrganizationLogo organization={org} className="size-14" />
        <div className="min-w-0 flex-1">
          <Heading as="h1" size="lg" className="truncate">
            {org.name}
          </Heading>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <Badge tone={roleMeta[org.myRole].tone}>{roleMeta[org.myRole].label}</Badge>
            {org.status === 'SUSPENDED' && <Badge tone="warning">Suspendue</Badge>}
            {org.status === 'ARCHIVED' && <Badge tone="muted">Archivée</Badge>}
          </div>
        </div>
      </header>
      {readOnly && (
        <Alert tone="warning">
          {org.status === 'SUSPENDED'
            ? 'Cette organisation est suspendue par KayConnect : elle est en lecture seule.'
            : 'Cette organisation est archivée : ses données sont conservées en lecture seule.'}
        </Alert>
      )}

      <nav
        aria-label="Sections de l’organisation"
        className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"
      >
        <ul className="flex min-w-max gap-1 border-b border-line">
          {tabs
            .filter((tab) => can(org.myRole, tab.permission))
            .map((tab) => (
              <li key={tab.label}>
                <NavLink
                  to={tab.path ? `${base}/${tab.path}` : base}
                  end
                  className={({ isActive }) =>
                    cn(
                      '-mb-px flex border-b-2 px-3 py-3 text-sm font-semibold whitespace-nowrap focus-ring transition-colors',
                      isActive
                        ? 'border-brand-600 text-brand-700'
                        : 'border-transparent text-steel-600 hover:text-ink',
                    )
                  }
                >
                  {tab.label}
                </NavLink>
              </li>
            ))}
        </ul>
      </nav>

      <Outlet context={{ organization: org, readOnly } satisfies OrganizationContext} />
    </div>
  );
}
