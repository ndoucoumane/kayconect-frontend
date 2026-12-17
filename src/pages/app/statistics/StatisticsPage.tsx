import { ChartColumn, Globe, Mail, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { LineChart } from '@/components/ui/LineChart';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Spinner';
import { EmptyState, ErrorState } from '@/components/ui/StatePanel';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { cardStatusMeta } from '@/features/cards/card-status';
import { countries } from '@/constants/countries';
import { routes } from '@/constants/routes';
import { relativeChange } from '@/features/analytics/aggregate';
import { chartPalette } from '@/features/analytics/chart-palette';
import {
  AnalyticsError,
  ComparisonLimitNote,
} from '@/features/analytics/components/AnalyticsNotices';
import { MeterList } from '@/features/analytics/components/MeterList';
import {
  PERIOD_OPTIONS,
  useStatistics,
  type PeriodDays,
} from '@/features/analytics/use-statistics';
import { isDemoMode } from '@/features/auth/api';
import { ScanSources } from '@/features/dashboard/components/ScanSources';
import { StatTile } from '@/features/dashboard/components/StatTile';
import { formatNumber, formatPercent, formatShortDay } from '@/lib/format';
import type { AnalyticsTotals } from '@/types/analytics';

type CountKey = Exclude<keyof AnalyticsTotals, 'clickThroughRate'>;

const indicators: { key: CountKey; label: string }[] = [
  { key: 'views', label: 'Visites' },
  { key: 'scans', label: 'Scans et accès par lien' },
  { key: 'clicks', label: 'Clics sur vos coordonnées' },
  { key: 'vcardDownloads', label: 'Téléchargements vCard' },
];

const periodOptions = PERIOD_OPTIONS.map((days) => ({
  value: String(days) as `${PeriodDays}`,
  label: `${days} jours`,
}));

function Panel({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string | undefined;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6"
    >
      <div>
        <h2 id={id} className="text-title-sm text-ink">
          {title}
        </h2>
        {description && <p className="mt-1 text-sm text-steel-600">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function StatisticsPage() {
  const [params, setParams] = useSearchParams();
  const days = (PERIOD_OPTIONS.find((value) => String(value) === params.get('periode')) ??
    30) as PeriodDays;
  const cardId = params.get('carte') ?? undefined;
  const { range, cardsQuery, published, analytics } = useStatistics(cardId, days);
  const setParam = (key: string, value: string | undefined) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );

  const { current, previous } = analytics;
  const periodLabel = `${days} jours précédents`;
  const labels = current.series.map((point) => formatShortDay(point.period));

  return (
    <div className="flex flex-col gap-8">
      <title>{`Statistiques — ${brand.name}`}</title>
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Eyebrow>Statistiques</Eyebrow>
          {isDemoMode && <Badge tone="warning">Données de démonstration</Badge>}
        </div>
        <Heading as="h1" size="lg">
          L’activité de vos cartes
        </Heading>
        <p className="text-fg-muted">
          Du {formatShortDay(range.from)} au {formatShortDay(range.to)} : visites, scans et actions
          de vos contacts.
        </p>
      </header>

      {cardsQuery.isError ? (
        <ErrorState
          title="Vos cartes n’ont pas pu être chargées"
          onRetry={() => void cardsQuery.refetch()}
        />
      ) : cardsQuery.isPending ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : published.length === 0 ? (
        <EmptyState
          icon={<ChartColumn />}
          title="Pas encore de statistiques"
          description="Publiez une carte et partagez-la : ses visites, scans et contacts enregistrés apparaîtront ici."
          action={<ButtonLink to={routes.appCards}>Voir mes cartes</ButtonLink>}
          className="bg-white"
        />
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Select
              aria-label="Carte analysée"
              value={cardId ?? ''}
              onChange={(event) => setParam('carte', event.target.value || undefined)}
              className="sm:w-72"
            >
              <option value="">Toutes mes cartes publiées</option>
              {published.map((card) => (
                <option key={card.id} value={card.id}>
                  {card.label}
                  {card.status !== 'ACTIVE'
                    ? ` (${cardStatusMeta[card.status].label.toLowerCase()})`
                    : ''}
                </option>
              ))}
            </Select>
            <SegmentedControl
              label="Période"
              options={periodOptions}
              value={String(days) as `${PeriodDays}`}
              onChange={(value) => setParam('periode', value === '30' ? undefined : value)}
              size="sm"
            />
          </div>

          {analytics.error ? (
            <AnalyticsError error={analytics.error} onRetry={analytics.refetch} />
          ) : analytics.isPending ? (
            <div aria-busy="true" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {indicators.map((item) => (
                <Skeleton key={item.key} className="h-44 rounded-2xl" />
              ))}
            </div>
          ) : (
            <>
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {indicators.map(({ key, label }) => (
                  <li key={key}>
                    <StatTile
                      label={label}
                      value={current.totals[key]}
                      change={previous && relativeChange(current.totals[key], previous.totals[key])}
                      periodLabel={periodLabel}
                      series={current.series.map((point) => ({
                        period: point.period,
                        value: point.totals[key],
                      }))}
                    />
                  </li>
                ))}
              </ul>
              <ComparisonLimitNote message={analytics.previousLimit} />

              <Panel
                id="evolution"
                title="Évolution dans le temps"
                description={
                  current.totals.clickThroughRate !== undefined
                    ? `Taux de clic : ${formatPercent(current.totals.clickThroughRate)} des visites aboutissent à une action de contact.`
                    : undefined
                }
              >
                <LineChart
                  series={[
                    {
                      name: 'Visites',
                      color: chartPalette.series1,
                      values: current.series.map((point) => point.totals.views),
                    },
                    {
                      name: 'Scans et accès par lien',
                      color: chartPalette.series2,
                      values: current.series.map((point) => point.totals.scans),
                    },
                  ]}
                  labels={labels}
                  formatValue={formatNumber}
                  summary={`Visites et scans par jour du ${formatShortDay(range.from)} au ${formatShortDay(range.to)} : ${formatNumber(current.totals.views)} visites et ${formatNumber(current.totals.scans)} scans au total.`}
                />
                <details className="group">
                  <summary className="w-fit cursor-pointer rounded-sm text-sm font-semibold text-accent focus-ring">
                    Afficher les données sous forme de tableau
                  </summary>
                  <div className="mt-3 max-h-80 overflow-auto rounded-lg border border-line">
                    <table className="w-full text-left text-sm tabular-nums">
                      <caption className="sr-only">Visites et scans par jour</caption>
                      <thead className="sticky top-0 bg-mist text-steel-600">
                        <tr>
                          <th scope="col" className="px-4 py-2 font-semibold">
                            Jour
                          </th>
                          <th scope="col" className="px-4 py-2 text-right font-semibold">
                            Visites
                          </th>
                          <th scope="col" className="px-4 py-2 text-right font-semibold">
                            Scans
                          </th>
                          <th scope="col" className="px-4 py-2 text-right font-semibold">
                            Clics
                          </th>
                          <th scope="col" className="px-4 py-2 text-right font-semibold">
                            vCard
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {current.series.map((point) => (
                          <tr key={point.period} className="border-t border-line">
                            <th scope="row" className="px-4 py-2 font-medium text-ink">
                              {formatShortDay(point.period)}
                            </th>
                            <td className="px-4 py-2 text-right">
                              {formatNumber(point.totals.views)}
                            </td>
                            <td className="px-4 py-2 text-right">
                              {formatNumber(point.totals.scans)}
                            </td>
                            <td className="px-4 py-2 text-right">
                              {formatNumber(point.totals.clicks)}
                            </td>
                            <td className="px-4 py-2 text-right">
                              {formatNumber(point.totals.vcardDownloads)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              </Panel>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Panel
                  id="clics"
                  title="Clics sur vos coordonnées"
                  description={`${formatNumber(current.totals.shares)} partage${current.totals.shares > 1 ? 's' : ''} de la carte sur la période.`}
                >
                  <MeterList
                    unit="clics"
                    items={[
                      { label: 'Téléphone', value: current.totals.phoneClicks, icon: <Phone /> },
                      {
                        label: 'WhatsApp',
                        value: current.totals.whatsappClicks,
                        icon: <SocialIcon network="whatsapp" />,
                      },
                      { label: 'Email', value: current.totals.emailClicks, icon: <Mail /> },
                      { label: 'Site web', value: current.totals.websiteClicks, icon: <Globe /> },
                    ]}
                  />
                </Panel>
                <ScanSources totals={current.totals} />
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Panel
                  id="pays"
                  title="Provenance"
                  description="Pays d’origine des visites, lorsqu’il est connu."
                >
                  {analytics.countries.length === 0 ? (
                    <p className="text-sm text-steel-600">
                      Aucune provenance connue sur la période.
                    </p>
                  ) : (
                    <MeterList
                      unit="visites"
                      items={analytics.countries.slice(0, 6).map(([code, value]) => ({
                        label: countries.find((item) => item.code === code)?.name ?? code,
                        value,
                      }))}
                    />
                  )}
                </Panel>
                {!cardId && published.length > 1 && (
                  <Panel id="comparaison" title="Comparaison des cartes">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm tabular-nums">
                        <caption className="sr-only">Indicateurs par carte</caption>
                        <thead className="text-steel-600">
                          <tr>
                            <th scope="col" className="py-2 pr-4 font-semibold">
                              Carte
                            </th>
                            <th scope="col" className="px-2 py-2 text-right font-semibold">
                              Visites
                            </th>
                            <th scope="col" className="px-2 py-2 text-right font-semibold">
                              Scans
                            </th>
                            <th scope="col" className="py-2 pl-2 text-right font-semibold">
                              vCard
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {analytics.perCard.map((item) => (
                            <tr key={item.cardId} className="border-t border-line">
                              <th scope="row" className="py-2.5 pr-4 font-semibold text-ink">
                                {published.find((card) => card.id === item.cardId)?.label ??
                                  item.cardId}
                              </th>
                              <td className="px-2 py-2.5 text-right">
                                {formatNumber(item.totals.views)}
                              </td>
                              <td className="px-2 py-2.5 text-right">
                                {formatNumber(item.totals.scans)}
                              </td>
                              <td className="py-2.5 pl-2 text-right">
                                {formatNumber(item.totals.vcardDownloads)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Panel>
                )}
              </div>

              <p className="text-sm text-steel-600">
                Les robots et les visites répétées d’un même visiteur sont exclus du décompte
                {analytics.excluded > 0
                  ? ` (${formatNumber(analytics.excluded)} accès écartés sur la période)`
                  : ''}
                .
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}
