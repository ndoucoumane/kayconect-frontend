import { ChartColumn, IdCard, SquarePlus } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Spinner';
import { EmptyState, ErrorState } from '@/components/ui/StatePanel';
import { Accent, Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { relativeChange } from '@/features/analytics/aggregate';
import {
  AnalyticsError,
  ComparisonLimitNote,
} from '@/features/analytics/components/AnalyticsNotices';
import { isDemoMode } from '@/features/auth/api';
import { ResendVerification } from '@/features/auth/components/ResendVerification';
import { useAuth } from '@/features/auth/session/use-auth';
import { DueReminders } from '@/features/dashboard/components/DueReminders';
import { CardsOverview } from '@/features/dashboard/components/CardsOverview';
import { FeaturedCardPanel } from '@/features/dashboard/components/FeaturedCardPanel';
import { QuickActions } from '@/features/dashboard/components/QuickActions';
import { ScanSources } from '@/features/dashboard/components/ScanSources';
import { StatTile } from '@/features/dashboard/components/StatTile';
import { DASHBOARD_PERIOD_DAYS, useDashboard } from '@/features/dashboard/use-dashboard';
import type { AnalyticsTotals } from '@/types/analytics';

const indicators: { key: keyof Omit<AnalyticsTotals, 'clickThroughRate'>; label: string }[] = [
  { key: 'views', label: 'Visites de vos cartes' },
  { key: 'scans', label: 'Scans et accès par lien' },
  { key: 'vcardDownloads', label: 'Contacts enregistrés' },
  { key: 'clicks', label: 'Clics sur vos coordonnées' },
];

function DashboardSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-8">
      <Skeleton className="h-64 rounded-2xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {indicators.map((item) => (
          <Skeleton key={item.key} className="h-44 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

type ActivitySectionProps = Pick<
  ReturnType<typeof useDashboard>,
  'analytics' | 'hasPublishedCards'
>;

function ActivitySection({ analytics, hasPublishedCards }: ActivitySectionProps) {
  const periodLabel = `${DASHBOARD_PERIOD_DAYS} jours précédents`;

  return (
    <section aria-labelledby="activite-titre" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="activite-titre" className="text-title-sm text-ink">
          Activité des {DASHBOARD_PERIOD_DAYS} derniers jours
        </h2>
        {isDemoMode && (
          <Badge tone="warning" title="Ces chiffres sont générés pour la démonstration.">
            Données de démonstration
          </Badge>
        )}
      </div>

      {!hasPublishedCards ? (
        <EmptyState
          icon={<ChartColumn />}
          title="Pas encore de statistiques"
          description="Publiez votre carte : ses visites, scans et contacts enregistrés apparaîtront ici."
        />
      ) : analytics.error ? (
        <AnalyticsError error={analytics.error} onRetry={analytics.refetch} />
      ) : analytics.isPending ? (
        <div aria-busy="true" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {indicators.map((item) => (
            <Skeleton key={item.key} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {indicators.map(({ key, label }) => (
            <li key={key}>
              <StatTile
                label={label}
                value={analytics.current.totals[key]}
                change={
                  analytics.previous &&
                  relativeChange(analytics.current.totals[key], analytics.previous.totals[key])
                }
                periodLabel={periodLabel}
                series={analytics.current.series.map((point) => ({
                  period: point.period,
                  value: point.totals[key],
                }))}
              />
            </li>
          ))}
        </ul>
      )}
      {!analytics.error && <ComparisonLimitNote message={analytics.previousLimit} />}
    </section>
  );
}

/** Vue d'ensemble de l'espace connecté. */
export function DashboardPage() {
  const { account } = useAuth();
  const { cardsQuery, cards, featured, featuredProfile, hasPublishedCards, analytics } =
    useDashboard();

  return (
    <div className="flex flex-col gap-10">
      <title>{`Vue d’ensemble — ${brand.name}`}</title>

      <header className="flex flex-col gap-3">
        <Eyebrow>Vue d’ensemble</Eyebrow>
        <Heading as="h1" size="lg">
          Bonjour {account?.firstName}, bienvenue sur <Accent>KayConnect</Accent>.
        </Heading>
        <p className="text-fg-muted">Retrouvez l’essentiel de vos cartes et de leur activité.</p>
      </header>

      {account && !account.emailVerified && (
        <Alert
          tone="warning"
          title="Confirmez votre adresse email"
          action={<ResendVerification email={account.email} className="max-w-xs" />}
        >
          Un lien de confirmation a été envoyé à {account.email}. Confirmez votre adresse pour
          sécuriser votre compte.
        </Alert>
      )}

      <DueReminders />

      {cardsQuery.isPending ? (
        <DashboardSkeleton />
      ) : cardsQuery.isError ? (
        <ErrorState
          title="Vos cartes n’ont pas pu être chargées"
          onRetry={() => void cardsQuery.refetch()}
        />
      ) : cards.length === 0 ? (
        <>
          <EmptyState
            icon={<IdCard />}
            title="Créez votre première carte"
            description="Renseignez votre profil, choisissez un modèle et obtenez votre lien et votre QR Code à partager."
            action={
              <ButtonLink to={routes.appNewCard}>
                <SquarePlus aria-hidden="true" />
                Créer ma carte
              </ButtonLink>
            }
            className="bg-white"
          />
          <QuickActions />
        </>
      ) : (
        <>
          {featured && (
            <FeaturedCardPanel
              card={featured}
              profile={featuredProfile.data}
              profileLoading={featuredProfile.isPending}
            />
          )}
          <ActivitySection analytics={analytics} hasPublishedCards={hasPublishedCards} />
          <QuickActions card={featured} />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {hasPublishedCards && !analytics.isPending && !analytics.error && (
              <ScanSources totals={analytics.current.totals} />
            )}
            <CardsOverview cards={cards} />
          </div>
        </>
      )}
    </div>
  );
}
