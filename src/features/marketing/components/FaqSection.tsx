import { Reveal } from '@/components/shared/Reveal';
import { Accordion } from '@/components/ui/Accordion';
import { Section } from '@/components/ui/Section';
import { Accent, SectionHeading } from '@/components/ui/Typography';
import { homeSections } from '@/constants/routes';
import { faq } from '../content';

const half = Math.ceil(faq.length / 2);

/** FAQ sur deux colonnes en desktop, une seule en mobile. */
export function FaqSection() {
  return (
    <Section id={homeSections.faq} aria-labelledby="faq-titre">
      <Reveal>
        <SectionHeading
          eyebrow="Questions fréquentes"
          title={
            <span id="faq-titre">
              Tout ce que vous devez savoir avant de <Accent>commencer</Accent>.
            </span>
          }
          className="max-w-4xl"
        />
      </Reveal>
      <div className="mt-12 grid lg:mt-14 lg:grid-cols-2 lg:gap-x-14">
        <Accordion items={faq.slice(0, half)} />
        <Accordion items={faq.slice(half)} className="border-t-0 lg:border-t" />
      </div>
    </Section>
  );
}
