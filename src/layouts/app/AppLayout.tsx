import { X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { AppSidebarContent } from './AppSidebar';
import { AppTopbar } from './AppTopbar';

/** Tiroir de navigation mobile, basé sur <dialog> (piège de focus, Échap). */
function MobileNavigation({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 64rem)');
    const handle = (event: MediaQueryListEvent) => event.matches && onClose();
    query.addEventListener('change', handle);
    return () => query.removeEventListener('change', handle);
  }, [onClose]);

  return (
    // Le clic sur le fond complète la touche Échap, gérée nativement par <dialog> via onCancel.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      data-scroll-lock
      aria-label="Navigation"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="m-0 h-dvh max-h-none w-[min(20rem,85vw)] max-w-none bg-white p-0 text-ink backdrop:bg-night/45 lg:hidden"
    >
      <div className="relative h-full">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la navigation"
          className="absolute top-3 right-3 z-10 rounded-lg p-2 focus-ring transition-colors hover:bg-mist"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
        <AppSidebarContent onNavigate={onClose} />
      </div>
    </dialog>
  );
}

/** Gabarit de l'espace connecté : barre latérale, barre supérieure, contenu. */
export function AppLayout() {
  const [navOpen, setNavOpen] = useState(false);
  const closeNav = useCallback(() => setNavOpen(false), []);

  return (
    <div className="min-h-dvh bg-mist">
      <meta name="robots" content="noindex" />
      <a
        href="#contenu"
        className="sr-only z-50 rounded-lg bg-ink px-4 py-2 font-semibold text-white focus-ring focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </a>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-white lg:block">
        <AppSidebarContent />
      </aside>
      <MobileNavigation open={navOpen} onClose={closeNav} />

      <div className="lg:pl-64">
        <AppTopbar onOpenNavigation={() => setNavOpen(true)} />
        <main
          id="contenu"
          className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 md:py-10 lg:px-8"
        >
          <Outlet />
        </main>
      </div>
      <ScrollRestoration />
    </div>
  );
}
