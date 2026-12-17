import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/shared/Reveal';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { routes } from '@/constants/routes';

export function FinalCtaSection() {
  return (
    <section aria-labelledby="cta-titre" className="pb-20 md:pb-28">
      <Container>
        <Reveal className="relative isolate overflow-hidden rounded-3xl bg-brand-600 px-6 py-16 text-center sm:px-12 md:py-24">
          <svg
            aria-hidden="true"
            viewBox="0 0 800 400"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 -z-10 size-full opacity-20"
          >
            {[120, 200, 280, 360, 440].map((r) => (
              <circle key={r} cx="400" cy="420" r={r} fill="none" stroke="white" strokeWidth="1" />
            ))}
          </svg>
          <h2 id="cta-titre" className="mx-auto max-w-3xl text-title-xl text-balance text-white">
            Votre prochain contact mérite mieux qu’une simple carte papier.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-body-lg text-pretty text-brand-100">
            Créez votre identité professionnelle numérique et faites de chaque rencontre une
            opportunité.
          </p>
          <ButtonLink to={routes.register} variant="inverse" size="lg" className="mt-10">
            Créer ma carte gratuitement
            <ArrowRight aria-hidden="true" />
          </ButtonLink>
        </Reveal>
      </Container>
    </section>
  );
}
