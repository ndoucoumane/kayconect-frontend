import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Check } from 'lucide-react';
import { Reveal } from '@/components/shared/Reveal';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { Accent, Eyebrow, Heading, SectionHeading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { useAuth } from '@/features/auth/session/use-auth';
import { AudienceVisual } from '@/features/marketing/components/AudienceVisual';
import { FinalCtaSection } from '@/features/marketing/components/FinalCtaSection';
import { businessFeatures } from '@/features/marketing/content';
import { roleMeta } from '@/features/organizations/permissions';
import { displayedPrice } from '@/features/pricing/plan-offer';
import { plansQuery } from '@/features/pricing/queries';
import type { OrganizationRole } from '@/types/organization';

const description =
  'KayConnect Business : les cartes de visite numériques de toute votre équipe, aux couleurs de l’entreprise, gérées depuis un seul espace.';

const steps = [
  {
    title: 'Créez l’espace de l’entreprise',
    text: 'Nom, logo, couleur de marque et informations légales reprises sur vos factures.',
  },
  {
    title: 'Invitez vos collaborateurs',
    text: 'Chacun reçoit un lien par email et rejoint l’organisation avec le rôle que vous choisissez.',
  },
  {
    title: 'Créez et attribuez les cartes',
    text: 'Une carte par collaborateur, au design de l’entreprise. Son lien ne change pas quand elle change de titulaire.',
  },
  {
    title: 'Suivez l’activité',
    text: 'Visites, scans et contacts enregistrés, par carte et par collaborateur.',
  },
];

const roles: OrganizationRole[] = [
  'ORGANIZATION_OWNER',
  'ORGANIZATION_ADMIN',
  'MANAGER',
  'MEMBER',
  'VIEWER',
];

/** Présentation de l'offre entreprise et de ses tarifs (catalogue du backend). */
export function BusinessPage() {
  const { status } = useAuth();
  const plans = useQuery(plansQuery());
  const orgPlans = (plans.data ?? []).filter((plan) => plan.scope === 'ORGANIZATION');
  const start =
    status === 'authenticated'
      ? { to: routes.appOrganizations, label: 'Créer l’espace de mon entreprise' }
      : { to: routes.register, label: 'Commencer gratuitement' };

  return (
    <>
      <title>{`KayConnect Business — ${brand.name}`}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={`KayConnect Business — ${brand.name}`} />
      <meta property="og:description" content={description} />

      <section aria-labelledby="business-titre" className="py-16 md:py-24">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <Reveal className="flex flex-col gap-6">
              <Eyebrow>KayConnect Business</Eyebrow>
              <Heading as="h1" id="business-titre" size="hero">
                Toute votre équipe, <Accent>une seule image</Accent>.
              </Heading>
              <p className="max-w-xl text-body-lg text-pretty text-fg-muted">
                Des cartes de visite numériques cohérentes pour tous vos collaborateurs, au design
                de l’entreprise, attribuées et suivies depuis un espace central.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <ButtonLink to={start.to} size="lg">
                  {start.label}
                  <ArrowRight aria-hidden="true" />
                </ButtonLink>
                <ButtonLink to={routes.contact} variant="secondary" size="lg">
                  Demander un devis
                </ButtonLink>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="aspect-[16/11] overflow-hidden rounded-3xl ring-1 ring-line">
                <AudienceVisual index={3} />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <Section tone="muted" aria-labelledby="fonctions-business">
        <Reveal>
          <SectionHeading
            eyebrow="Fonctionnalités"
            title={
              <span id="fonctions-business">
                Pensé pour les <Accent>équipes</Accent>.
              </span>
            }
          />
        </Reveal>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {businessFeatures.map(({ icon: Icon, title, description: text }) => (
            <li
              key={title}
              className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-6"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="font-bold text-ink">{title}</h3>
              <p className="text-[0.9375rem] leading-relaxed text-steel-600">{text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section aria-labelledby="etapes-business">
        <Reveal>
          <SectionHeading
            eyebrow="Mise en place"
            title={
              <span id="etapes-business">
                Opérationnel en <Accent>quatre étapes</Accent>.
              </span>
            }
          />
        </Reveal>
        <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-brand-600 font-extrabold text-white">
                {index + 1}
              </span>
              <h3 className="font-bold text-ink">{step.title}</h3>
              <p className="text-[0.9375rem] leading-relaxed text-steel-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="night" aria-labelledby="roles-business">
        <Reveal>
          <SectionHeading
            eyebrow="Rôles"
            title={
              <span id="roles-business">
                Chacun ses <Accent>droits</Accent>.
              </span>
            }
            description="Des rôles précis pour décider qui gère les membres, les cartes, le design, les contacts ou l’abonnement."
          />
        </Reveal>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {roles.map((role) => (
            <li key={role} className="rounded-2xl border border-border bg-white/[0.04] p-5">
              <p className="font-bold text-fg">{roleMeta[role].label}</p>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                {roleMeta[role].description}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      {orgPlans.length > 0 && (
        <Section aria-labelledby="tarifs-business">
          <Reveal>
            <SectionHeading
              eyebrow="Tarifs"
              title={
                <span id="tarifs-business">
                  Une offre à la taille de votre <Accent>équipe</Accent>.
                </span>
              }
            />
          </Reveal>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {orgPlans.map((plan) => {
              const price = displayedPrice(plan, 'YEARLY');
              return (
                <li
                  key={plan.code}
                  className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-6"
                >
                  <h3 className="text-title-sm text-ink">{plan.name}</h3>
                  <p className="flex flex-wrap items-baseline gap-x-1.5">
                    <span className="text-[1.75rem] leading-none font-extrabold tracking-[-0.03em] text-ink">
                      {price.amount}
                    </span>
                    {price.unit && (
                      <span className="text-sm font-semibold text-steel-600">{price.unit}</span>
                    )}
                  </p>
                  {plan.description && <p className="text-sm text-steel-600">{plan.description}</p>}
                  <ul className="flex flex-col gap-2 text-sm text-ink">
                    {plan.maxSeats && !plan.perSeat && (
                      <li className="flex gap-2">
                        <Check aria-hidden="true" className="mt-0.5 size-4 text-brand-600" />
                        Jusqu’à {plan.maxSeats} collaborateurs
                      </li>
                    )}
                    {plan.trialDays && (
                      <li className="flex gap-2">
                        <Check aria-hidden="true" className="mt-0.5 size-4 text-brand-600" />
                        Essai gratuit de {plan.trialDays} jours
                      </li>
                    )}
                    <li className="flex gap-2">
                      <Check aria-hidden="true" className="mt-0.5 size-4 text-brand-600" />
                      {plan.premiumTemplates ? 'Modèles premium' : 'Modèles gratuits'}
                    </li>
                  </ul>
                  <ButtonLink
                    to={plan.quoteOnly ? routes.contact : start.to}
                    variant={plan.perSeat ? 'primary' : 'secondary'}
                    className="mt-auto"
                  >
                    {plan.quoteOnly ? 'Demander un devis' : start.label}
                  </ButtonLink>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      <FinalCtaSection />
    </>
  );
}
