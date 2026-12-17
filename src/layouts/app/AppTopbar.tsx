import { ArrowUpRight, LogOut, Menu, Settings, SquarePlus } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Logo } from '@/components/shared/Logo';
import { ButtonLink } from '@/components/ui/Button';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { routes } from '@/constants/routes';
import { useAuth } from '@/features/auth/session/use-auth';

function initials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

/** Barre supérieure de l'espace connecté : menu mobile, création rapide, menu du compte. */
export function AppTopbar({ onOpenNavigation }: { onOpenNavigation: () => void }) {
  const { account, logout } = useAuth();
  const navigate = useNavigate();
  if (!account) return null;

  async function handleLogout() {
    await logout();
    navigate(routes.home, { replace: true });
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 lg:hidden">
        <button
          type="button"
          onClick={onOpenNavigation}
          aria-label="Ouvrir la navigation"
          aria-haspopup="dialog"
          className="-ml-2 rounded-lg p-2 text-ink focus-ring transition-colors hover:bg-mist"
        >
          <Menu aria-hidden="true" className="size-6" />
        </button>
        <Logo />
      </div>
      <span className="hidden lg:block" />

      <div className="flex items-center gap-3">
        <ButtonLink to={routes.appNewCard} size="sm" className="hidden sm:inline-flex">
          <SquarePlus aria-hidden="true" />
          Créer une carte
        </ButtonLink>
        <DropdownMenu
          label="Menu du compte"
          triggerClassName="flex items-center gap-2.5 rounded-full p-0.5 pr-1 transition-colors hover:bg-mist sm:pr-3"
          trigger={
            <>
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-full bg-brand-600 text-sm font-extrabold text-white"
              >
                {initials(account.firstName, account.lastName)}
              </span>
              <span className="hidden text-sm font-semibold text-ink sm:inline">
                {account.firstName}
              </span>
            </>
          }
          header={
            <>
              <p className="truncate text-sm font-bold text-ink">
                {account.firstName} {account.lastName}
              </p>
              <p className="truncate text-sm text-steel-600">{account.email}</p>
            </>
          }
          items={[
            {
              label: 'Paramètres du compte',
              to: routes.appSettings,
              icon: <Settings aria-hidden="true" />,
            },
            { label: 'Retour au site', to: routes.home, icon: <ArrowUpRight aria-hidden="true" /> },
            {
              label: 'Se déconnecter',
              onSelect: handleLogout,
              icon: <LogOut aria-hidden="true" />,
              tone: 'danger',
            },
          ]}
        />
      </div>
    </header>
  );
}
