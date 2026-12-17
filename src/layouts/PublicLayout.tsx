import { Outlet, ScrollRestoration } from 'react-router';
import { SiteFooter } from '@/components/shared/SiteFooter';
import { SiteHeader } from '@/components/shared/SiteHeader';

/** Gabarit du site public : header sticky, contenu, footer. */
export function PublicLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenu"
        className="sr-only z-50 rounded-lg bg-ink px-4 py-2 font-semibold text-white focus-ring focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </a>
      <SiteHeader />
      <main id="contenu" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
      {/* Remonte en haut à chaque page et fait défiler jusqu'à l'ancre (#section) demandée. */}
      <ScrollRestoration />
    </div>
  );
}
