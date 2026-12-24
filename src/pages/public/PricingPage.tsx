import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Building2, Check, Nfc, QrCode, Sparkles, Truck } from 'lucide-react';
import { Reveal } from '@/components/shared/Reveal';
import { Accordion, type AccordionItem } from '@/components/ui/Accordion';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Accent, Eyebrow, Heading, SectionHeading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { useAuth } from '@/features/auth/session/use-auth';
import { routes } from '@/constants/routes';
import { FinalCtaSection } from '@/features/marketing/components/FinalCtaSection';
import { PhysicalCard } from '@/features/marketing/components/PhysicalCard';
import { DELIVERY_PROMISE, offers, type Offer } from '@/features/pricing/offers';
import { displayedPrice, formatPrice, includedCardLabel } from '@/features/pricing/plan-offer';
import { cardProductsQuery, deliveryZonesQuery, plansQuery } from '@/features/pricing/queries';
import { cn } from '@/lib/cn';
import type { CardProduct, DeliveryZone, Plan } from '@/types/pricing';

const description =
  'Les offres ElysCard en francs CFA : Basic, Pro et Elite, chacune avec une carte de visite NFC livrée en 24 h à Dakar. Équipez aussi votre entreprise avec Business.';

type FeaturedOffer = { offer: Offer; plan: Plan };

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

function PlanCard({ offer, plan }: FeaturedOffer) {
  const highlighted = offer.code === 'PRO';
  const { status } = useAuth();
  // Connecté : l'offre se commande dans l'espace ; sinon, l'inscription d'abord.
  const to =
    status === 'authenticated'
      ? `${routes.appSubscription}?offre=${plan.code}&periode=annuel`
      : routes.register;
  const price = displayedPrice(plan, 'YEARLY');
  const unit = offer.unit ?? price.unit;
  const note = offer.note ?? price.note;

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
      <p className="text-eyebrow text-accent uppercase">{offer.audience}</p>
      <h3 id={`offre-${plan.code}`} className="mt-3 text-title-md text-fg">
        {plan.name}
      </h3>
      <p className="mt-2 min-h-[3lh] text-[0.9375rem] leading-relaxed text-fg-muted">
        {offer.pitch}
      </p>

      <div className="mt-6 flex flex-col gap-1">
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-[2.5rem] leading-none font-extrabold tracking-[-0.035em] text-fg">
            {price.amount}
          </span>
          {unit && <span className="font-semibold text-fg-muted">{unit.trim()}</span>}
        </p>
        <p className="min-h-[1lh] text-sm text-fg-muted">{note}</p>
      </div>

      {plan.includedCardProductCode && (
        <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-fg">
          <Truck aria-hidden="true" className="size-4 shrink-0 text-accent" />
          {DELIVERY_PROMISE}
        </p>
      )}

      <ButtonLink
        to={to}
        variant={highlighted ? 'inverse' : 'primary'}
        size="lg"
        fullWidth
        className="mt-6"
      >
        Choisir {plan.name}
        <ArrowRight aria-hidden="true" />
      </ButtonLink>
      <p className="mt-3 min-h-[1lh] text-center text-sm text-fg-muted">
        {plan.trialDays ? `Essai gratuit de ${plan.trialDays} jours` : ''}
      </p>

      <div className="mt-6 flex flex-1 flex-col gap-4 border-t border-border pt-6">
        {offer.intro && <p className="text-sm font-bold text-fg">{offer.intro}</p>}
        <FeatureList items={offer.features} tone={highlighted ? 'night' : 'light'} />
      </div>
    </article>
  );
}

function PlansSkeleton() {
  return (
    <div aria-busy="true" className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {offers.map((offer) => (
        <Skeleton key={offer.code} className="h-[640px] rounded-3xl" />
      ))}
    </div>
  );
}

/** Offres d'organisation : Business (par collaborateur) et Enterprise (sur devis). */
function OrganizationsBand({
  business,
  enterprise,
  teamTrial,
}: {
  business?: Plan | undefined;
  enterprise?: Plan | undefined;
  teamTrial?: Plan | undefined;
}) {
  if (!business && !enterprise) return null;
  const price = business && displayedPrice(business, 'MONTHLY');
  return (
    <Reveal className="mt-14 flex flex-col gap-6 rounded-3xl border border-line bg-mist p-7 sm:p-9 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex gap-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-brand-600 ring-1 ring-line">
          <Building2 aria-hidden="true" className="size-6" />
        </span>
        <div className="flex flex-col gap-2">
          <h3 className="text-title-sm text-ink">Pour les équipes et les entreprises</h3>
          <p className="max-w-2xl text-[0.9375rem] leading-relaxed text-steel-600">
            {business && price && (
              <>
                <strong className="text-ink">{business.name}</strong> : les cartes de vos
                collaborateurs, harmonisées et gérées depuis un même espace, à partir de{' '}
                {price.amount}
                {price.unit}.{' '}
              </>
            )}
            {teamTrial && (
              <>
                L’offre {teamTrial.name} est gratuite jusqu’à {teamTrial.maxSeats}{' '}
                collaborateurs.{' '}
              </>
            )}
            {enterprise && (
              <>
                <strong className="text-ink">{enterprise.name}</strong>, sur devis : jusqu’à{' '}
                {enterprise.maxSeats} collaborateurs et {enterprise.maxCards} cartes.
              </>
            )}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-3">
        <ButtonLink to={routes.contact} variant="secondary" size="lg">
          Parler à notre équipe
        </ButtonLink>
        {enterprise && (
          <ButtonLink to={routes.contact} variant="ghost" size="lg">
            Demander un devis
          </ButtonLink>
        )}
      </div>
    </Reveal>
  );
}

type ComparisonRow = { label: string; value: (plan: Plan) => string | boolean };

const comparisonRows: ComparisonRow[] = [
  {
    label: 'Carte de visite NFC incluse',
    value: (plan) =>
      plan.includedCardProductCode
        ? includedCardLabel(plan)?.includes('premium')
          ? 'Premium'
          : 'PVC'
        : false,
  },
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
  { label: 'Carnet de contacts, notes et rappels', value: () => true },
  { label: 'Modèles premium du Design Studio', value: (plan) => plan.premiumTemplates },
  {
    label: 'Historique des statistiques',
    value: (plan) =>
      plan.analyticsHistoryDays ? `${plan.analyticsHistoryDays} jours` : 'Sans limite',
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
        <caption className="sr-only">Comparaison des offres ElysCard</caption>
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
                D’autres cartes, <Accent>à l’unité</Accent>.
              </span>
            }
            description="Approchée d’un smartphone (NFC) ou scannée (QR Code), elle ouvre votre carte numérique. En plus de la carte incluse dans votre offre, commandez-en d’autres pour vos activités ou en remplacement."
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
  const trial = plans.find((plan) => plan.trialDays);
  return [
    {
      id: 'carte-incluse',
      title: 'Comment recevoir ma carte NFC incluse ?',
      content: `Dès que le paiement de votre offre est confirmé, commandez votre carte depuis « Cartes physiques » dans votre espace : elle est offerte, livraison comprise (${DELIVERY_PROMISE.toLowerCase()}), ou à retirer gratuitement.`,
    },
    {
      id: 'duree',
      title: 'Combien de temps dure mon offre ?',
      content:
        'Une année à partir de la confirmation du paiement. Rien n’est prélevé automatiquement : vous choisissez de renouveler ou non à l’échéance, et un rappel vous est envoyé quelques jours avant.',
    },
    ...(trial
      ? [
          {
            id: 'essai',
            title: 'Comment fonctionne l’essai gratuit ?',
            content: `L’offre ${trial.name} s’essaie gratuitement pendant ${trial.trialDays} jours, sans moyen de paiement à fournir. L’essai prend fin à son échéance : rien n’est prélevé automatiquement. La carte NFC est incluse à partir du paiement de l’offre.`,
          },
        ]
      : []),
    {
      id: 'gratuit',
      title: 'Puis-je créer ma carte avant de choisir une offre ?',
      content:
        'Oui. Votre compte démarre avec une carte numérique, son lien et son QR Code : vous la préparez, puis choisissez l’offre qui vous convient.',
    },
    {
      id: 'carte-physique',
      title: 'Puis-je commander d’autres cartes physiques ?',
      content:
        'Oui. En plus de la carte incluse, d’autres cartes (PVC, premium ou métal, QR Code ou NFC) se commandent à l’unité depuis votre espace.',
    },
    {
      id: 'devise',
      title: 'Dans quelle devise sont les prix ?',
      content: 'Tous les prix sont en francs CFA (XOF), TTC.',
    },
  ];
}

export function PricingPage() {
  const plans = useQuery(plansQuery());
  const products = useQuery(cardProductsQuery());
  const zones = useQuery(deliveryZonesQuery());

  const byCode = new Map((plans.data ?? []).map((plan) => [plan.code, plan]));
  const featured = offers.flatMap((offer) => {
    const plan = byCode.get(offer.code);
    return plan ? [{ offer, plan }] : [];
  });
  const organizationPlans = (plans.data ?? []).filter((plan) => plan.scope === 'ORGANIZATION');
  const business = organizationPlans.find((plan) => !plan.free && !plan.quoteOnly);
  const enterprise = organizationPlans.find((plan) => plan.quoteOnly);
  const teamTrial = organizationPlans.find((plan) => plan.free);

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
              Trois offres à l’année, chacune avec sa carte de visite NFC. Commandez-la depuis votre
              espace : elle vous est livrée en 24 h à Dakar.
            </p>
            <Badge tone="success" className="mt-7 gap-1.5">
              <Nfc aria-hidden="true" className="size-3.5" />
              Carte NFC incluse dans chaque offre
            </Badge>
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
                  {featured.map(({ offer, plan }, index) => (
                    <Reveal key={offer.code} delay={index * 100} className="min-w-0">
                      <PlanCard offer={offer} plan={plan} />
                    </Reveal>
                  ))}
                </div>
                <OrganizationsBand
                  business={business}
                  enterprise={enterprise}
                  teamTrial={teamTrial}
                />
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
                Carte incluse, durée, <Accent>essai</Accent>.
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
