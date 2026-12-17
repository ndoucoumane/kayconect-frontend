import { Reveal } from '@/components/shared/Reveal';
import {
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardMedia,
  CardMeta,
  CardTitle,
} from '@/components/ui/Card';
import { Section } from '@/components/ui/Section';
import { TextLink } from '@/components/ui/TextLink';
import { Accent, SectionHeading } from '@/components/ui/Typography';
import { audiences, type Audience } from '../content';

/** Visuel de secours tant qu'aucune photo n'est fournie pour un public. */
function AudienceIllustration({ icon: Icon, index }: { icon: Audience['icon']; index: number }) {
  const night = index % 3 === 1;
  return (
    <div
      aria-hidden="true"
      className={
        'relative flex size-full items-center justify-center overflow-hidden ' +
        (night ? 'surface-night' : 'bg-brand-50')
      }
    >
      <svg
        viewBox="0 0 320 200"
        className="absolute inset-0 size-full"
        preserveAspectRatio="xMidYMid slice"
      >
        {[60, 95, 130, 165].map((r) => (
          <circle
            key={r}
            cx="160"
            cy="100"
            r={r}
            fill="none"
            stroke={night ? '#93A6F2' : '#2445D8'}
            strokeOpacity={night ? 0.22 : 0.1}
          />
        ))}
      </svg>
      <span
        className={
          'relative flex size-20 items-center justify-center rounded-2xl transition-transform duration-500 group-hover/card:scale-105 ' +
          (night ? 'bg-brand-600 text-white' : 'bg-white text-brand-600 shadow-float')
        }
      >
        <Icon className="size-9" strokeWidth={1.6} />
      </span>
    </div>
  );
}

export function AudiencesSection() {
  return (
    <Section aria-labelledby="publics-titre">
      <Reveal>
        <SectionHeading
          eyebrow="Pour qui"
          title={
            <span id="publics-titre">
              Une identité professionnelle qui vous accompagne <Accent>partout</Accent>.
            </span>
          }
          className="max-w-4xl"
        />
      </Reveal>
      <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
        {audiences.map((audience, index) => (
          <Reveal as="li" key={audience.title} delay={(index % 3) * 100} className="flex">
            <Card interactive className="w-full">
              <CardMedia>
                {audience.image ? (
                  <img
                    src={audience.image.src}
                    alt={audience.image.alt}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <AudienceIllustration icon={audience.icon} index={index} />
                )}
              </CardMedia>
              <CardBody>
                <CardTitle>{audience.title}</CardTitle>
                <CardDescription>{audience.description}</CardDescription>
                <CardMeta items={audience.tags} />
              </CardBody>
              <CardFooter>
                <TextLink to={audience.link.to} arrow>
                  {audience.link.label}
                </TextLink>
              </CardFooter>
            </Card>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
