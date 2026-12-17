import { ArrowLeft, Clock } from 'lucide-react';
import { brand } from '@/constants/brand';
import { ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { routes } from '@/constants/routes';

type ComingSoonPageProps = {
  title: string;
  description: string;
};

/**
 * Page affichée pour une destination prévue mais pas encore livrée.
 * Elle l'indique clairement plutôt que de simuler une fonctionnalité absente.
 */
export function ComingSoonPage({ title, description }: ComingSoonPageProps) {
  return (
    <Section className="min-h-[60vh]">
      <title>{`${title} — ${brand.name}`}</title>
      <meta name="robots" content="noindex" />
      <div className="flex max-w-2xl flex-col">
        <span className="flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Clock aria-hidden="true" className="size-6" />
        </span>
        <Eyebrow className="mt-8">Bientôt disponible</Eyebrow>
        <Heading as="h1" size="xl" className="mt-4">
          {title}
        </Heading>
        <p className="mt-5 text-body-lg text-pretty text-fg-muted">{description}</p>
        <ButtonLink to={routes.home} variant="secondary" className="mt-10 w-fit">
          <ArrowLeft aria-hidden="true" />
          Retour à l’accueil
        </ButtonLink>
      </div>
    </Section>
  );
}
