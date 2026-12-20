import { Reveal } from '@/components/shared/Reveal';
import { Section } from '@/components/ui/Section';
import { Accent, SectionHeading } from '@/components/ui/Typography';
import { whyReasons } from '../content';

export function WhySection() {
  return (
    <Section aria-labelledby="pourquoi-titre">
      <Reveal>
        <SectionHeading
          eyebrow="Pourquoi KayConnect"
          title={
            <span id="pourquoi-titre">
              Les cartes traditionnelles ont leurs limites. Le networking <Accent>évolue</Accent>.
            </span>
          }
          className="max-w-4xl"
        />
      </Reveal>
      <ul className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12 lg:mt-16">
        {whyReasons.map(({ icon: Icon, title, description }, index) => (
          <Reveal as="li" key={title} delay={index * 100} className="flex flex-col gap-4">
            <h3 className="flex items-center gap-3 text-title-sm text-fg">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              {title}
            </h3>
            <p className="leading-relaxed text-fg-muted">{description}</p>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
