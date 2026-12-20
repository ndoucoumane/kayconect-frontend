import { IdCard } from 'lucide-react';
import { LogoMark } from '@/components/shared/Logo';
import { ButtonLink } from '@/components/ui/Button';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';

/** Carte inconnue, en brouillon, suspendue, archivée ou dont le profil est désactivé. */
export function CardUnavailablePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-mist px-4 py-16 text-center">
      <title>{`Carte indisponible — ${brand.name}`}</title>
      <meta name="robots" content="noindex" />
      <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <IdCard aria-hidden="true" className="size-7" />
      </span>
      <h1 className="mt-6 text-title-lg text-ink">Cette carte n’est pas disponible</h1>
      <p className="mt-3 max-w-md text-pretty text-steel-600">
        Elle a peut-être été suspendue ou archivée par son propriétaire, ou le lien est incomplet.
        Demandez-lui de vous partager sa carte à nouveau.
      </p>
      <ButtonLink to={routes.home} variant="secondary" className="mt-8">
        Découvrir KayConnect
      </ButtonLink>
      <p className="mt-12 flex items-center gap-2 text-sm text-steel-600">
        <LogoMark className="size-5" />
        {brand.tagline}
      </p>
    </main>
  );
}
