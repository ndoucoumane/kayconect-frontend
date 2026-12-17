import { ArrowLeft, Clock } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';

/** Section de l'espace connecté prévue mais pas encore livrée. */
export function AppComingSoonPage({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex max-w-2xl flex-col rounded-2xl border border-line bg-white p-7 sm:p-10">
      <title>{`${title} — ${brand.name}`}</title>
      <span className="flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <Clock aria-hidden="true" className="size-6" />
      </span>
      <Eyebrow className="mt-7">Bientôt disponible</Eyebrow>
      <Heading as="h1" size="lg" className="mt-3">
        {title}
      </Heading>
      <p className="mt-4 text-pretty text-fg-muted">{description}</p>
      <ButtonLink to={routes.app} variant="secondary" className="mt-8 w-fit">
        <ArrowLeft aria-hidden="true" />
        Retour à la vue d’ensemble
      </ButtonLink>
    </div>
  );
}
