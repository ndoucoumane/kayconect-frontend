import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Logo } from '@/components/shared/Logo';
import { Accent, Eyebrow } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { PhoneCardPreview } from '@/features/marketing/components/PhoneCardPreview';

const benefits = [
  'Une carte professionnelle à votre image',
  'Un lien et un QR Code permanents',
  'Vos coordonnées toujours à jour',
];

type AuthLayoutProps = {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  /** Lien secondaire sous le formulaire (ex. « Pas encore de compte ? »). */
  footer?: ReactNode;
};

/** Gabarit des écrans d'authentification : formulaire à gauche, présentation KayConect à droite. */
export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)]">
      <title>{`${title} — ${brand.name}`}</title>
      <meta name="robots" content="noindex" />

      <div className="flex flex-col px-4 py-6 sm:px-10 lg:px-16 lg:py-10">
        <header>
          <Link
            to={routes.home}
            aria-label="KayConect — accueil"
            className="block w-fit rounded-md focus-ring"
          >
            <Logo />
          </Link>
        </header>
        <main id="contenu" className="flex flex-1 items-center py-12">
          <div className="mx-auto w-full max-w-[420px]">
            <h1 className="text-title-lg text-fg">{title}</h1>
            {description && <div className="mt-3 text-pretty text-fg-muted">{description}</div>}
            <div className="mt-8">{children}</div>
            {footer && (
              <div className="mt-8 text-center text-[0.9375rem] text-fg-muted">{footer}</div>
            )}
          </div>
        </main>
        <footer className="text-center text-xs text-fg-muted lg:text-left">
          © {new Date().getFullYear()} {brand.name}. {brand.tagline}
        </footer>
      </div>

      <aside
        aria-hidden="true"
        // Hauteur de l'écran, fixée pendant le défilement : le téléphone reste visible quelle que soit
        // la longueur du formulaire (avec ou sans bandeau de démonstration).
        className="relative isolate hidden overflow-hidden surface-night lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:p-14 xl:p-16"
      >
        <div className="pointer-events-none absolute -top-40 -right-40 -z-10 size-[620px] rounded-full bg-[radial-gradient(closest-side,rgb(147_166_242/0.18),transparent)]" />
        <div>
          <Eyebrow>Identité professionnelle numérique</Eyebrow>
          <p className="mt-5 max-w-md text-title-xl text-fg [@media(max-height:820px)]:text-title-lg">
            Le contact devient <Accent>connexion</Accent>.
          </p>
          <ul className="mt-8 flex flex-col gap-3 [@media(max-height:820px)]:mt-5 [@media(max-height:820px)]:gap-2">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-3 text-fg-muted">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {benefit}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mt-10 flex min-h-0 flex-1 items-center justify-center">
          {/* Largeur limitée par la hauteur disponible (rapport 9/19) : jamais coupé en bas. */}
          <PhoneCardPreview className="w-[min(260px,calc((100dvh-28rem)*9/19))] rotate-[4deg] [@media(max-height:820px)]:w-[min(240px,calc((100dvh-22rem)*9/19))]" />
        </div>
      </aside>
    </div>
  );
}
