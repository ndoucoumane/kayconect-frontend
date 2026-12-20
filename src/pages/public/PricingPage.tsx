import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Building2, Check, Nfc, QrCode, Sparkles, Truck } from 'lucide-react';
import { useState } from 'react';
import { Reveal } from '@/components/shared/Reveal';
import { Accordion, type AccordionItem } from '@/components/ui/Accordion';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Section } from '@/components/ui/Section';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Accent, Eyebrow, Heading, SectionHeading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { useAuth } from '@/features/auth/session/use-auth';
import { routes } from '@/constants/routes';
import { FinalCtaSection } from '@/features/marketing/components/FinalCtaSection';
import { PhysicalCard } from '@/features/marketing/components/PhysicalCard';
import {
  displayedPrice,
  formatPrice,
  includedEverywhere,
  planHighlights,
  teamFeatures,
  yearlySavingMonths,
  type BillingPeriod,
} from '@/features/pricing/plan-offer';
import { cardProductsQuery, deliveryZonesQuery, plansQuery } from '@/features/pricing/queries';
import { cn } from '@/lib/cn';
import type { CardProduct, DeliveryZone, Plan } from '@/types/pricing';

const description =
  'Les offres KayConnect en francs CFA : commencez gratuitement, passez à Pro pour plusieurs cartes et les modèles premium, ou équipez votre entreprise avec Business.';

/** Les trois offres mises en avant, dans l'ordre d'affichage ; les autres codes sont ignorés. */
const FEATURED = ['FREE', 'PRO', 'BUSINESS'] as const;
type FeaturedCode = (typeof FEATURED)[number];

const presentation: Record<
  FeaturedCode,
  { audience: string; pitch: string; intro?: string; cta: string; to: string }
> = {
  FREE: {
    audience: 'Pour démarrer',
    pitch: 'Votre carte de visite numérique, son lien et son QR Code, sans payer.',
    cta: 'Créer ma carte gratuite',
    to: routes.register,
  },
  PRO: {
    audience: 'Pour les professionnels',
    pitch: 'Plusieurs cartes pour vos activités, les modèles premium et tout l’historique.',
    intro: 'Tout Gratuit, et en plus :',
    cta: 'Commencer gratuitement',
    to: routes.register,
  },
  BUSINESS: {
    audience: 'Pour les équipes',
    pitch: 'Les cartes de vos collaborateurs, harmonisées et gérées depuis un même espace.',
    intro: 'Tout Pro pour chaque collaborateur, et en plus :',
    cta: 'Parler à notre équipe',
    to: routes.contact,
  },
};

function FeatureList({ items, tone }: { items: readonly string[]; tone: 'light' | 'night' }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-[0.9375rem] leading-snug">
          <span
            className={cn(
              'mt-px flex size-5 shrink-0 items-center justify-center rounded-full',
              tone === 'night' ? 'bg-white/10 text-brand-300' : 'bg-brand-50 text-brand-600',
            )}
          >
            <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
          </span>
          <span className="text-fg">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function PlanCard({
  plan,
  code,
  period,
  teamTrial,
}: {
  plan: Plan;
  code: FeaturedCode;
  period: BillingPeriod;
  teamTrial?: Plan | undefined;
}) {
  const highlighted = code === 'PRO';
  const { status } = useAuth();
  const { audience, pitch, intro, ...action } = presentation[code];
  // Connecté : l'offre personnelle se choisit dans l'espace, avec la périodicité affichée.
  const { cta, to } =
    status !== 'authenticated' || code === 'BUSINESS'
      ? action
      : code === 'FREE'
        ? { cta: 'Accéder à mon espace', to: routes.app }
        : {
            cta: `Choisir ${plan.name}`,
            to: `${routes.appSubscription}?offre=${plan.code}&periode=${period === 'YEARLY' ? 'annuel' : 'mensuel'}`,
          };
  const price = displayedPrice(plan, period);
  const features =
    code === 'FREE'
      ? [...planHighlights(plan), ...includedEverywhere]
      : code === 'BUSINESS'
        ? [...planHighlights(plan), ...teamFeatures]
        : planHighlights(plan);

  return (
    <article
      aria-labelledby={`offre-${plan.code}`}
      className={cn(
        'relative flex h-full flex-col rounded-3xl p-7 sm:p-8',
        highlighted
          ? 'surface-night shadow-float ring-1 ring-white/10 lg:-my-4 lg:py-12'
          : 'border border-line bg-white',
      )}
    >
      {highlighted && (
        <span className="absolute -top-3.5 left-7 inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3.5 py-1.5 text-xs font-bold tracking-wide text-white uppercase shadow-dialog sm:left-8">
          <Sparkles aria-hidden="true" className="size-3.5" />
          Recommandé
        </span>
      )}
      <p className="text-eyebrow text-accent uppercase">{audience}</p>
      <h3 id={`offre-${plan.code}`} className="mt-3 text-title-md text-fg">
        {plan.name}
      </h3>
      <p className="mt-2 min-h-[3lh] text-[0.9375rem] leading-relaxed text-fg-muted">{pitch}</p>

      <div className="mt-6 flex flex-col gap-1">
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-[2.5rem] leading-none font-extrabold tracking-[-0.035em] text-fg">
            {price.amount}
          </span>
          {price.unit && <span className="font-semibold text-fg-muted">{price.unit}</span>}
        </p>
        <p className="min-h-[1lh] text-sm text-fg-muted">{price.note}</p>
      </div>

      <ButtonLink
        to={to}
        variant={highlighted ? 'inverse' : code === 'FREE' ? 'secondary' : 'primary'}
        size="lg"
        fullWidth
        className="mt-7"
      >
        {cta}
        <ArrowRight aria-hidden="true" />
      </ButtonLink>
      <p className="mt-3 min-h-[1lh] text-center text-sm text-fg-muted">
        {plan.trialDays ? `Essai gratuit de ${plan.trialDays} jours` : ''}
      </p>

      <div className="mt-6 flex flex-1 flex-col gap-4 border-t border-border pt-6">
        {intro && <p className="text-sm font-bold text-fg">{intro}</p>}
        <FeatureList items={features} tone={highlighted ? 'night' : 'light'} />
        {teamTrial && (
          <p className="mt-auto rounded-xl bg-mist p-4 text-sm leading-relaxed text-steel-600">
            Petite équipe ? L’offre <strong className="text-ink">{teamTrial.name}</strong> est
            gratuite jusqu’à {teamTrial.maxSeats} collaborateurs.
          </p>
        )}
      </div>
    </article>
  );
}

function PlansSkeleton() {
  return (
    <div aria-busy="true" className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {FEATURED.map((code) => (
        <Skeleton key={code} className="h-[640px] rounded-3xl" />
      ))}
    </div>
  );
}

function EnterpriseBand({ plan }: { plan: Plan }) {
  return (
    <Reveal className="mt-14 flex flex-col gap-6 rounded-3xl border border-line bg-mist p-7 sm:p-9 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex gap-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-brand-600 ring-1 ring-line">
          <Building2 aria-hidden="true" className="size-6" />
        </span>
        <div className="flex flex-col gap-2">
          <h3 className="text-title-sm text-ink">
            {plan.name} <span className="font-semibold text-steel-600">— sur devis</span>
          </h3>
          <p className="max-w-2xl text-[0.9375rem] leading-relaxed text-steel-600">
            Pour les grandes organisations : jusqu’à {plan.maxSeats} collaborateurs et{' '}
            {plan.maxCards} cartes, modèles premium, volumes et accompagnement adaptés à votre
            structure.
          </p>
        </div>
      </div>
      <ButtonLink to={routes.contact} variant="secondary" size="lg" className="shrink-0">
        Demander un devis
      </ButtonLink>
    </Reveal>
  );
}

type ComparisonRow = { label: string; value: (plan: Plan) => string | boolean };

const comparisonRows: ComparisonRow[] = [
  {
    label: 'Cartes numériques',
    value: (plan) => (plan.perSeat ? `${plan.maxCards} par collaborateur` : String(plan.maxCards)),
  },
  {
    label: 'Profils professionnels',
    value: (plan) =>
      plan.perSeat ? `${plan.maxProfiles} par collaborateur` : String(plan.maxProfiles),
  },
  { label: 'Lien permanent et QR Code personnalisable', value: () => true },
  { label: 'Fiche contact (vCard) et formulaire de contact', value: () => true },
  { label: 'Carnet de contacts, notes, rappels et exports', value: () => true },
  { label: 'Modèles premium du Design Studio', value: (plan) => plan.premiumTemplates },
  {
    label: 'Historique des statistiques',
    value: (plan) =>
      plan.analyticsHistoryDays ? `${plan.analyticsHistoryDays} jours` : 'Sans limite',
  },
  {
    label: 'Gestion d’équipe et design d’entreprise',
    value: (plan) => plan.scope === 'ORGANIZATION',
  },
  {
    label: 'Essai gratuit',
    value: (plan) => (plan.trialDays ? `${plan.trialDays} jours` : false),
  },
];

function ComparisonCell({ value }: { value: string | boolean }) {
  if (value === true)
    return (
      <>
        <Check aria-hidden="true" className="mx-auto size-5 text-brand-600" strokeWidth={2.5} />
        <span className="sr-only">Inclus</span>
      </>
    );
  if (value === false)
    return (
      <>
        <span aria-hidden="true" className="text-steel-400">
          —
        </span>
        <span className="sr-only">Non inclus</span>
      </>
    );
  return <span className="font-semibold text-ink">{value}</span>;
}

function ComparisonTable({ plans }: { plans: Plan[] }) {
  return (
    // relative : les libellés « sr-only » (position absolue) restent dans la zone défilante.
    <div
      role="region"
      aria-label="Comparaison des offres (défilement horizontal sur petit écran)"
      // Focalisable : la zone défile au clavier quand le tableau dépasse l'écran.
      tabIndex={0}
      className="relative mt-12 overflow-x-auto rounded-2xl border border-line bg-white focus-ring"
    >
      <table className="w-full min-w-[640px] border-collapse text-[0.9375rem]">
        <caption className="sr-only">Comparaison des offres KayConnect</caption>
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="p-5 text-left font-semibold text-steel-600">
              Fonctionnalité
            </th>
            {plans.map((plan) => (
              <th
                key={plan.code}
                scope="col"
                className={cn(
                  'p-5 text-center font-extrabold text-ink',
                  plan.code === 'PRO' && 'bg-brand-50 text-brand-700',
                )}
              >
                {plan.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {comparisonRows.map((row) => (
            <tr key={row.label} className="border-b border-line last:border-0">
              <th scope="row" className="p-5 text-left font-medium text-ink">
                {row.label}
              </th>
              {plans.map((plan) => (
                <td
                  key={plan.code}
                  className={cn('p-5 text-center', plan.code === 'PRO' && 'bg-brand-50/60')}
                >
                  <ComparisonCell value={row.value(plan)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProductItem({ product }: { product: CardProduct }) {
  const Icon = product.technology === 'NFC' ? Nfc : QrCode;
  return (
    <li className="flex items-start gap-4 rounded-2xl border border-border bg-white/[0.04] p-5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-accent ring-1 ring-white/10">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-bold text-fg">{product.name}</h3>
          {!product.inStock && (
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-semibold text-brand-100">
              Bientôt disponible
            </span>
          )}
        </div>
        {product.description && (
          <p className="mt-1 text-sm leading-relaxed text-fg-muted">{product.description}</p>
        )}
      </div>
      <p className="shrink-0 text-right font-extrabold whitespace-nowrap text-fg">
        {formatPrice(product.unitPrice, product.currency)}
      </p>
    </li>
  );
}

function PhysicalCardsSection({
  products,
  zones,
}: {
  products: CardProduct[];
  zones: DeliveryZone[];
}) {
  if (products.length === 0) return null;
  return (
    <Section tone="night" aria-labelledby="cartes-physiques-titre">
      <div className="grid items-start gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal className="flex flex-col gap-8 lg:sticky lg:top-28">
          <SectionHeading
            size="lg"
            eyebrow="En complément"
            title={
              <span id="cartes-physiques-titre">
                Une carte physique, <Accent>achetée une fois</Accent>.
              </span>
            }
            description="Approchée d’un smartphone (NFC) ou scannée (QR Code), elle ouvre votre carte numérique. Facultative : votre lien et votre QR Code suffisent pour partager vos coordonnées."
          />
          <PhysicalCard className="w-full max-w-[380px] -rotate-3" />
        </Reveal>
        <Reveal delay={120} className="flex flex-col gap-6">
          <ul className="flex flex-col gap-3">
            {products.map((product) => (
              <ProductItem key={product.code} product={product} />
            ))}
          </ul>
          {zones.length > 0 && (
            <p className="flex items-start gap-3 text-sm leading-relaxed text-fg-muted">
              <Truck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
              <span>
                Prix TTC. Livraison :{' '}
                {zones
                  .map((zone) => `${zone.name} ${formatPrice(zone.fee, zone.currency)}`)
                  .join(' · ')}{' '}
                ; retrait gratuit.
              </span>
            </p>
          )}
        </Reveal>
      </div>
    </Section>
  );
}

function pricingFaq(plans: Plan[]): AccordionItem[] {
  const trial = plans.find((plan) => plan.trialDays)?.trialDays;
  const yearly = plans.map(yearlySavingMonths).find((months) => months > 0);
  return [
    {
      id: 'gratuit',
      title: 'Puis-je utiliser KayConnect sans payer ?',
      content:
        'Oui. L’offre Gratuit n’a pas de limite de durée : votre carte numérique, son lien, son QR Code, la fiche contact et votre carnet de contacts restent disponibles.',
    },
    ...(trial
      ? [
          {
            id: 'essai',
            title: 'Comment fonctionne l’essai gratuit ?',
            content: `Les offres payantes s’essaient gratuitement pendant ${trial} jours, sans moyen de paiement à fournir. L’essai prend fin à son échéance : rien n’est prélevé automatiquement.`,
          },
        ]
      : []),
    ...(yearly
      ? [
          {
            id: 'annuel',
            title: 'Pourquoi choisir le paiement annuel ?',
            content: `Payé à l’année, l’abonnement revient à ${yearly} mois offerts par rapport au paiement mensuel.`,
          },
        ]
      : []),
    {
      id: 'resiliation',
      title: 'Puis-je résilier à tout moment ?',
      content:
        'Oui. La résiliation prend effet à la fin de la période payée : votre offre reste active jusque-là, et vous pouvez annuler la résiliation avant l’échéance.',
    },
    {
      id: 'carte-physique',
      title: 'La carte physique est-elle obligatoire ?',
      content:
        'Non. Elle complète la carte numérique pour les rencontres en personne ; elle s’achète une fois, indépendamment de l’abonnement.',
    },
    {
      id: 'devise',
      title: 'Dans quelle devise sont les prix ?',
      content: 'Tous les prix sont en francs CFA (XOF). Les cartes physiques sont affichées TTC.',
    },
  ];
}

export function PricingPage() {
  const [period, setPeriod] = useState<BillingPeriod>('YEARLY');
  const plans = useQuery(plansQuery());
  const products = useQuery(cardProductsQuery());
  const zones = useQuery(deliveryZonesQuery());

  const byCode = new Map((plans.data ?? []).map((plan) => [plan.code, plan]));
  const featured = FEATURED.flatMap((code) => {
    const plan = byCode.get(code);
    return plan ? [{ code, plan }] : [];
  });
  const enterprise = (plans.data ?? []).find((plan) => plan.quoteOnly);
  const savings = Math.max(0, ...featured.map(({ plan }) => yearlySavingMonths(plan)));

  return (
    <>
      <title>{`Tarifs — ${brand.name}`}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={`Tarifs — ${brand.name}`} />
      <meta property="og:description" content={description} />

      <section
        aria-labelledby="tarifs-titre"
        className="relative isolate overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(60%_60%_at_50%_0%,var(--color-brand-50),transparent)]"
        />
        <Container>
          <Reveal className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <Eyebrow>Tarifs</Eyebrow>
            <Heading as="h1" id="tarifs-titre" size="hero" className="mt-5">
              Des offres claires, <Accent>en francs CFA</Accent>.
            </Heading>
            <p className="mt-6 max-w-2xl text-body-lg text-pretty text-fg-muted">
              Commencez gratuitement. Passez à Pro quand votre activité grandit, ou équipez toute
              votre équipe avec Business.
            </p>
            <div className="mt-9 flex flex-col items-center gap-3">
              <SegmentedControl
                label="Périodicité de paiement"
                options={[
                  { value: 'MONTHLY', label: 'Mensuel' },
                  { value: 'YEARLY', label: 'Annuel' },
                ]}
                value={period}
                onChange={setPeriod}
              />
              {savings > 0 && <Badge tone="success">Annuel : {savings} mois offerts</Badge>}
            </div>
          </Reveal>

          <div className="mt-16 lg:mt-20">
            <h2 className="sr-only">Nos offres</h2>
            {plans.isError ? (
              <ErrorState
                title="Les offres n’ont pas pu être chargées"
                onRetry={() => void plans.refetch()}
              />
            ) : !plans.data ? (
              <PlansSkeleton />
            ) : (
              <>
                <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-3 lg:gap-6">
                  {featured.map(({ code, plan }, index) => (
                    <Reveal key={code} delay={index * 100} className="min-w-0">
                      <PlanCard
                        plan={plan}
                        code={code}
                        period={period}
                        teamTrial={
                          code === 'BUSINESS'
                            ? (plans.data ?? []).find(
                                (item) => item.scope === 'ORGANIZATION' && item.free,
                              )
                            : undefined
                        }
                      />
                    </Reveal>
                  ))}
                </div>
                {enterprise && <EnterpriseBand plan={enterprise} />}
              </>
            )}
          </div>
        </Container>
      </section>

      {featured.length > 0 && (
        <Section tone="muted" aria-labelledby="comparaison-titre">
          <Reveal>
            <SectionHeading
              eyebrow="Comparer"
              title={
                <span id="comparaison-titre">
                  Le détail des <Accent>offres</Accent>.
                </span>
              }
            />
          </Reveal>
          <ComparisonTable plans={featured.map(({ plan }) => plan)} />
        </Section>
      )}

      <PhysicalCardsSection products={products.data ?? []} zones={zones.data ?? []} />

      <Section aria-labelledby="faq-tarifs-titre">
        <Reveal>
          <SectionHeading
            eyebrow="Questions fréquentes"
            title={
              <span id="faq-tarifs-titre">
                Abonnement, essai, <Accent>résiliation</Accent>.
              </span>
            }
          />
        </Reveal>
        <div className="mt-12 max-w-4xl">
          <Accordion items={pricingFaq(featured.map(({ plan }) => plan))} />
        </div>
      </Section>

      <FinalCtaSection />
    </>
  );
}
