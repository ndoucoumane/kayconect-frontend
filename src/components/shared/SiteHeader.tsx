import { Menu, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ButtonLink } from '@/components/ui/Button';
import { mainNavigation } from '@/constants/navigation';
import { routes } from '@/constants/routes';
import { useAuth } from '@/features/auth/session/use-auth';
import { useScrolled } from '@/hooks/use-scrolled';
import { cn } from '@/lib/cn';
import { Logo } from './Logo';

const navLinkClasses =
  'focus-ring rounded-md px-3 py-2 text-[0.9375rem] font-medium text-fg-muted transition-colors hover:text-fg';

/** Header du site public : sticky, fond blanc, filet fin qui apparaît au défilement. */
export function SiteHeader() {
  const scrolled = useScrolled();
  const { status } = useAuth();
  const authenticated = status === 'authenticated';
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b bg-white transition-colors duration-200',
        scrolled ? 'border-line' : 'border-transparent',
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center justify-between gap-6 px-4 sm:px-6 lg:h-[4.5rem] lg:px-8">
        <Link to={routes.home} aria-label="KayConnect — accueil" className="rounded-md focus-ring">
          <Logo />
        </Link>

        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNavigation.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={navLinkClasses}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {authenticated ? (
            <ButtonLink to={routes.app} size="sm" className="h-10 px-4">
              Mon espace
            </ButtonLink>
          ) : (
            <>
              <Link to={routes.login} className={navLinkClasses}>
                Se connecter
              </Link>
              <ButtonLink to={routes.register} size="sm" className="h-10 px-4">
                Créer ma carte
              </ButtonLink>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Ouvrir le menu"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          className="-mr-2 rounded-lg p-2 text-ink focus-ring transition-colors hover:bg-mist lg:hidden"
        >
          <Menu aria-hidden="true" className="size-6" />
        </button>
      </div>

      <MobileMenu open={menuOpen} onClose={closeMenu} authenticated={authenticated} />
    </header>
  );
}

/** Menu mobile plein écran, basé sur <dialog> (piège de focus, Échap, restitution du focus). */
function MobileMenu({
  open,
  onClose,
  authenticated,
}: {
  open: boolean;
  onClose: () => void;
  authenticated: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Ferme le menu si l'écran repasse en largeur desktop.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 64rem)');
    const handle = (event: MediaQueryListEvent) => event.matches && onClose();
    query.addEventListener('change', handle);
    return () => query.removeEventListener('change', handle);
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      data-scroll-lock
      aria-label="Menu"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-white p-0 text-ink backdrop:bg-transparent lg:hidden"
    >
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center justify-between border-b border-line px-4 sm:px-6">
          <Link
            to={routes.home}
            onClick={onClose}
            aria-label="KayConnect — accueil"
            className="rounded-md focus-ring"
          >
            <Logo />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le menu"
            className="-mr-2 rounded-lg p-2 focus-ring transition-colors hover:bg-mist"
          >
            <X aria-hidden="true" className="size-6" />
          </button>
        </div>

        <nav
          aria-label="Navigation principale"
          className="flex-1 overflow-y-auto px-4 py-6 sm:px-6"
        >
          <ul className="flex flex-col">
            {mainNavigation.map((item) => (
              <li key={item.to} className="border-b border-line">
                <Link
                  to={item.to}
                  onClick={onClose}
                  className="flex py-4 text-[1.375rem] font-bold tracking-[-0.025em] focus-ring"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-3 border-t border-line p-4 sm:p-6">
          {authenticated ? (
            <ButtonLink to={routes.app} size="lg" fullWidth onClick={onClose}>
              Mon espace
            </ButtonLink>
          ) : (
            <>
              <ButtonLink to={routes.register} size="lg" fullWidth onClick={onClose}>
                Créer ma carte
              </ButtonLink>
              <ButtonLink
                to={routes.login}
                variant="secondary"
                size="lg"
                fullWidth
                onClick={onClose}
              >
                Se connecter
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
