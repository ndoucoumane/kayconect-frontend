import { Reveal } from '@/components/shared/Reveal';
import { Section } from '@/components/ui/Section';
import { Accent, SectionHeading } from '@/components/ui/Typography';
import { homeSections } from '@/constants/routes';
import { steps } from '../content';

/** Timeline horizontale sur desktop, verticale sur mobile. */
export function HowItWorksSection() {
  return (
    <Section id={homeSections.howItWorks} tone="night" aria-labelledby="comment-titre">
      <Reveal>
        <SectionHeading
          eyebrow="Comment ça marche"
          title={
            <span id="comment-titre">
              De votre profil à votre prochaine <Accent>connexion</Accent>.
            </span>
          }
        />
      </Reveal>

      <div className="relative mt-14 lg:mt-20">
        {/* Ligne de la timeline */}
        <span
          aria-hidden="true"
          className="absolute top-1.5 bottom-1.5 left-[5px] w-px bg-brand-300/35 lg:top-[5px] lg:right-0 lg:bottom-auto lg:left-0 lg:h-px lg:w-auto"
        />
        <ol className="relative grid gap-10 lg:grid-cols-4 lg:gap-8">
          {steps.map((step, index) => (
            <Reveal
              as="li"
              key={step.title}
              delay={index * 120}
              className="relative flex flex-col pl-10 lg:pt-10 lg:pl-0"
            >
              <span
                aria-hidden="true"
                className="absolute top-0.5 left-0 size-[11px] rounded-full bg-brand-300 ring-4 ring-night lg:top-0"
              />
              <p className="flex items-baseline gap-3">
                <span className="text-[1.75rem] leading-none font-extrabold tracking-[-0.03em] text-accent">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-eyebrow text-accent uppercase">{step.label}</span>
              </p>
              <h3 className="mt-4 text-title-sm text-fg lg:ml-[3.25rem]">{step.title}</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg-muted lg:ml-[3.25rem]">
                {step.description}
              </p>
            </Reveal>
          ))}
        </ol>
      </div>
    </Section>
  );
}
