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
import { audiences } from '../content';
import { AudienceVisual } from './AudienceVisual';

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
                  <AudienceVisual index={index} />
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
