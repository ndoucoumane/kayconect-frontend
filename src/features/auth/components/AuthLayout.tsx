import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Logo } from '@/components/shared/Logo';
import { TextLink } from '@/components/ui/TextLink';
import { Accent, Eyebrow } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { PhoneCardPreview } from '@/features/marketing/components/PhoneCardPreview';
import { LoginShowcase } from './LoginShowcase';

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
  /**
   * `showcase` (connexion) : illustration sur fond clair à gauche, formulaire à droite.
   * `default` : formulaire à gauche, présentation ElysCard sur fond nuit à droite.
   */
  variant?: 'default' | 'showcase';
};

/** Gabarit des écrans d'authentification (deux mises en page, voir `variant`). */
export function AuthLayout({
  title,
  description,
  children,
  footer,
  variant = 'default',
}: AuthLayoutProps) {
  if (variant === 'showcase') {
    return (
      <ShowcaseLayout title={title} description={description} footer={footer}>
        {children}
      </ShowcaseLayout>
    );
  }
  return (
    // Sur grand écran, la page tient dans la hauteur de l'écran : l'illustration ne repousse plus le formulaire.
    <div className="grid min-h-dvh lg:h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] lg:overflow-hidden">
      <title>{`${title} — ${brand.name}`}</title>
      <meta name="robots" content="noindex" />

      <div className="flex flex-col px-4 py-6 sm:px-10 lg:h-dvh lg:overflow-y-auto lg:px-16 lg:py-10">
        <header>
          <Link
            to={routes.home}
            aria-label="ElysCard — accueil"
            className="block w-fit rounded-md focus-ring"
          >
            <Logo />
          </Link>
        </header>
        <main id="contenu" className="flex flex-1 items-center py-12 lg:py-6">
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
        className="relative isolate hidden overflow-hidden surface-night lg:flex lg:h-dvh lg:flex-col lg:p-14 xl:p-16"
      >
        <div className="pointer-events-none absolute -top-40 -right-40 -z-10 size-[620px] rounded-full bg-[radial-gradient(closest-side,rgb(147_166_242/0.18),transparent)]" />
        <div>
          <Eyebrow>Identité professionnelle numérique</Eyebrow>
          <p className="mt-5 max-w-md text-title-xl text-fg">
            Le contact devient <Accent>connexion</Accent>.
          </p>
          <ul className="mt-8 flex flex-col gap-3">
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
        <div className="relative mt-10 flex justify-center">
          <PhoneCardPreview className="w-[240px] rotate-[4deg] xl:w-[260px]" />
        </div>
      </aside>
    </div>
  );
}

/** Connexion : illustration et accroche à gauche (fond clair), formulaire à droite (fond blanc). */
function ShowcaseLayout({
  title,
  description,
  children,
  footer,
}: Omit<AuthLayoutProps, 'variant'>) {
  const homeLink = (
    <Link
      to={routes.home}
      aria-label="ElysCard — accueil"
      className="block w-fit rounded-md focus-ring"
    >
      <Logo />
    </Link>
  );
  return (
    // Sur grand écran, la page tient dans la hauteur de l'écran : ni l'illustration ni le formulaire ne défilent.
    <div className="grid min-h-dvh lg:h-dvh lg:grid-cols-2 lg:overflow-hidden">
      <title>{`${title} — ${brand.name}`}</title>
      <meta name="robots" content="noindex" />

      <aside className="relative isolate hidden overflow-hidden bg-mist lg:flex lg:h-dvh lg:flex-col lg:px-14 lg:py-8 xl:px-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-40 -z-10 size-[640px] rounded-full bg-[radial-gradient(closest-side,rgb(147_166_242/0.22),transparent)]"
        />
        {homeLink}
        <div className="flex min-h-0 flex-1 flex-col gap-6 pt-6">
          <div className="max-w-lg">
            <p className="text-title-lg text-ink">
              Retrouvez votre <Accent>réseau professionnel</Accent>.
            </p>
            <p className="mt-3 text-pretty text-steel-600">
              Vos cartes, vos nouveaux contacts et l’activité de vos rencontres, au même endroit.
            </p>
          </div>
          <LoginShowcase />
        </div>
      </aside>

      {/* Défilement seulement en dernier recours (messages d'erreur sur un écran très bas). */}
      <div className="flex flex-col bg-white px-4 py-6 sm:px-10 lg:h-dvh lg:overflow-y-auto lg:px-16 lg:py-6">
        <header className="lg:hidden">{homeLink}</header>
        <main id="contenu" className="flex flex-1 items-center py-12 lg:py-4">
          <div className="mx-auto w-full max-w-[440px]">
            <h1 className="text-title-lg text-fg">{title}</h1>
            {description && <div className="mt-3 text-pretty text-fg-muted">{description}</div>}
            <div className="mt-8">{children}</div>
            {footer && (
              <div className="mt-8 text-center text-[0.9375rem] text-fg-muted">{footer}</div>
            )}
          </div>
        </main>
        <footer className="flex flex-col items-center gap-1 text-center text-sm text-fg-muted">
          <p>
            Besoin d’aide ? <TextLink to={routes.help}>Consultez le centre d’aide</TextLink>
          </p>
          <p className="text-xs">
            © {new Date().getFullYear()} {brand.name}. {brand.tagline}
          </p>
        </footer>
      </div>
    </div>
  );
}
