import { ShieldAlert } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/StatePanel';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { isPlatformAdmin } from '@/features/admin/labels';
import { isDemoMode } from '@/features/auth/api';
import { useAuth } from '@/features/auth/session/use-auth';
import { cn } from '@/lib/cn';

/** Onglets du back office. */
const tabs = [
  { path: '', label: 'Vue d’ensemble' },
  { path: 'commandes', label: 'Commandes' },
  { path: 'supports', label: 'Supports et livraison' },
  { path: 'paiements', label: 'Paiements' },
  { path: 'abonnements', label: 'Abonnements' },
  { path: 'utilisateurs', label: 'Utilisateurs' },
  { path: 'cartes', label: 'Cartes' },
  { path: 'organisations', label: 'Organisations' },
  { path: 'activite', label: 'Activité' },
];

/** Back office : réservé aux administrateurs de la plateforme (SUPER_ADMIN). */
export function AdminLayout() {
  const { account } = useAuth();

  if (!isPlatformAdmin(account)) {
    return (
      <EmptyState
        icon={<ShieldAlert />}
        title="Accès réservé à l’administration"
        description="Cette section est réservée aux administrateurs de ElysCard."
        className="bg-white"
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <title>{`Administration — ${brand.name}`}</title>
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Eyebrow>Back office</Eyebrow>
          {isDemoMode && <Badge tone="warning">Démonstration</Badge>}
        </div>
        <Heading as="h1" size="lg">
          Administration de ElysCard
        </Heading>
        <p className="max-w-2xl text-fg-muted">
          Commandes de cartes, supports, paiements, comptes et cartes de tous les clients. Chaque
          action est enregistrée dans le journal d’audit.
        </p>
      </header>

      <nav
        aria-label="Sections de l’administration"
        className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"
      >
        <ul className="flex min-w-max gap-1 border-b border-line">
          {tabs.map((tab) => (
            <li key={tab.label}>
              <NavLink
                to={tab.path ? `${routes.admin}/${tab.path}` : routes.admin}
                end={tab.path === ''}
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

      <Outlet />
    </div>
  );
}
