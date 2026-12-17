import { ArrowRight, ShieldCheck } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Accent, Eyebrow, Heading } from '@/components/ui/Typography';
import { homeAnchor, homeSections, routes } from '@/constants/routes';
import { HeroVisual } from './HeroVisual';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(180deg,#F1F3FA_0%,#FFFFFF_88%)]">
      <Container className="grid items-center gap-12 pt-12 pb-16 sm:pt-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:pt-20 lg:pb-24">
        <div className="flex animate-fade-up flex-col">
          <Eyebrow>Identité professionnelle numérique</Eyebrow>
          <Heading as="h1" size="hero" className="mt-6">
            Votre carte de visite. <br className="hidden sm:block" />
            Une nouvelle façon de <Accent>connecter</Accent>.
          </Heading>
          <p className="mt-6 max-w-xl text-body-lg text-pretty text-fg-muted">
            Créez votre carte de visite numérique, partagez vos coordonnées en un instant et
            transformez chaque rencontre professionnelle en une nouvelle opportunité.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to={routes.register} size="lg">
              Créer ma carte gratuitement
              <ArrowRight aria-hidden="true" />
            </ButtonLink>
            <ButtonLink to={homeAnchor(homeSections.howItWorks)} variant="secondary" size="lg">
              Découvrir comment ça marche
            </ButtonLink>
          </div>
          <p className="mt-6 flex items-center gap-2 text-sm text-fg-muted">
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-accent" />
            Sans impression. Sans application obligatoire pour vos contacts.
          </p>
        </div>

        <div className="animate-fade-up [animation-delay:150ms]">
          <HeroVisual />
        </div>
      </Container>
    </section>
  );
}
