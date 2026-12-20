import { ArrowUpRight, LifeBuoy } from 'lucide-react';
import { Link, NavLink } from 'react-router';
import { Logo } from '@/components/shared/Logo';
import { routes } from '@/constants/routes';
import { isPlatformAdmin } from '@/features/admin/labels';
import { useAuth } from '@/features/auth/session/use-auth';
import { cn } from '@/lib/cn';
import { adminNavItem, appNavigation } from './app-navigation';

/** Contenu de la barre latérale, partagé entre desktop et tiroir mobile. */
export function AppSidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { account } = useAuth();
  const navigation = isPlatformAdmin(account) ? [...appNavigation, adminNavItem] : appNavigation;
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Link
          to={routes.app}
          onClick={onNavigate}
          aria-label="KayConnect — vue d’ensemble"
          className="rounded-md focus-ring"
        >
          <Logo />
        </Link>
      </div>

      <nav aria-label="Espace KayConnect" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="flex flex-col gap-1">
          {navigation.map(({ label, to, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end ?? false}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.9375rem] font-semibold focus-ring transition-colors',
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-steel-600 hover:bg-mist hover:text-ink',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2 bottom-2 -left-3 w-1 rounded-r-full bg-brand-600"
                      />
                    )}
                    <Icon aria-hidden="true" className="size-5 shrink-0" />
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex flex-col gap-1 border-t border-line px-3 py-4">
        <Link
          to={routes.help}
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-steel-600 focus-ring transition-colors hover:bg-mist hover:text-ink"
        >
          <LifeBuoy aria-hidden="true" className="size-4" />
          Centre d’aide
        </Link>
        <Link
          to={routes.home}
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-steel-600 focus-ring transition-colors hover:bg-mist hover:text-ink"
        >
          <ArrowUpRight aria-hidden="true" className="size-4" />
          Retour au site
        </Link>
      </div>
    </div>
  );
}
