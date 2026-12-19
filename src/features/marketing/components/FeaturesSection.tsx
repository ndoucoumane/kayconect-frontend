import { Reveal } from '@/components/shared/Reveal';
import {
  Card,
  CardBody,
  CardDescription,
  CardMedia,
  CardMeta,
  CardTitle,
} from '@/components/ui/Card';
import { Section } from '@/components/ui/Section';
import { Accent, SectionHeading } from '@/components/ui/Typography';
import { homeSections } from '@/constants/routes';
import { features } from '../content';
import { FeaturePhoto } from './FeaturePhoto';
import { FeatureVisual } from './FeatureVisual';

export function FeaturesSection() {
  return (
    <Section id={homeSections.features} tone="muted" aria-labelledby="fonctionnalites-titre">
      <Reveal>
        <SectionHeading
          eyebrow="Fonctionnalités"
          title={
            <span id="fonctionnalites-titre">
              Une carte, plusieurs <Accent>possibilités</Accent>.
            </span>
          }
          description="Tout ce qu’il faut pour présenter votre activité, partager vos coordonnées et garder le lien après la rencontre."
        />
      </Reveal>
      <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
        {features.map((feature, index) => (
          <Reveal as="li" key={feature.title} delay={(index % 3) * 100} className="flex">
            <Card interactive className="w-full">
              <CardMedia className="aspect-[16/9]">
                {feature.photo ? (
                  <FeaturePhoto kind={feature.photo} />
                ) : (
                  <FeatureVisual kind={feature.visual} />
                )}
              </CardMedia>
              <CardBody>
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
                <CardMeta items={feature.meta} />
              </CardBody>
            </Card>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
