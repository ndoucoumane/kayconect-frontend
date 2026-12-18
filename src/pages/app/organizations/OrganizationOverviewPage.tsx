import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { can, roleMeta } from '@/features/organizations/permissions';
import { organizationAnalyticsQuery } from '@/features/organizations/queries';
import { lastDays } from '@/lib/dates';
import { formatNumber, formatShortDay } from '@/lib/format';
import type { AnalyticsTotals } from '@/types/analytics';
import { useOrganization } from '@/features/organizations/organization-context';

const indicators: { key: keyof Omit<AnalyticsTotals, 'clickThroughRate'>; label: string }[] = [
  { key: 'views', label: 'Visites' },
  { key: 'scans', label: 'Scans et accès par lien' },
  { key: 'clicks', label: 'Clics sur les coordonnées' },
  { key: 'vcardDownloads', label: 'Fiches contact enregistrées' },
];

function Table({
  caption,
  headers,
  rows,
}: {
  caption: string;
  headers: string[];
  rows: { key: string; cells: (string | number)[] }[];
}) {
  return (
    <div
      role="region"
      aria-label={`${caption} (défilement horizontal sur petit écran)`}
      // Focalisable : la zone défile au clavier quand le tableau dépasse l'écran.
      tabIndex={0}
      className="relative overflow-x-auto rounded-xl border border-line focus-ring"
    >
      <table className="w-full min-w-[560px] text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line bg-mist text-steel-600">
            {headers.map((header, index) => (
              <th
                key={header}
                scope="col"
                className={
                  index === 0 ? 'p-3 text-left font-semibold' : 'p-3 text-right font-semibold'
                }
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b border-line last:border-0">
              {row.cells.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row" className="p-3 text-left font-semibold text-ink">
                    {cell}
                  </th>
                ) : (
                  <td key={index} className="p-3 text-right text-ink">
                    {typeof cell === 'number' ? formatNumber(cell) : cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Activité de l'organisation sur 30 jours : totaux, par collaborateur et par carte. */
export function OrganizationOverviewPage() {
  const { organization } = useOrganization();
  const range = useMemo(() => lastDays(30), []);
  const allowed = can(organization.myRole, 'ANALYTICS_READ');
  const analytics = useQuery({
    ...organizationAnalyticsQuery(organization.id, range),
    enabled: allowed,
  });

  if (!allowed) {
    return (
      <section className="rounded-2xl border border-line bg-white p-5 sm:p-7">
        <h2 className="text-title-sm text-ink">
          Votre rôle : {roleMeta[organization.myRole].label}
        </h2>
        <p className="mt-2 text-fg-muted">{roleMeta[organization.myRole].description}</p>
        <p className="mt-2 text-sm text-steel-600">
          Les cartes que l’entreprise vous attribue apparaissent dans « Mes cartes ».
        </p>
      </section>
    );
  }
  if (analytics.isError) {
    return (
      <ErrorState
        title="Les statistiques n’ont pas pu être chargées"
        onRetry={() => void analytics.refetch()}
      />
    );
  }
  if (!analytics.data) return <Skeleton className="h-80 rounded-2xl" />;
  const { totals, cards, collaborators } = analytics.data;

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-steel-600">
        Du {formatShortDay(range.from)} au {formatShortDay(range.to)} · robots et visites répétées
        exclus.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {indicators.map(({ key, label }) => (
          <li key={key} className="rounded-2xl border border-line bg-white p-5">
            <p className="text-sm font-semibold text-steel-600">{label}</p>
            <p className="mt-2 text-[2rem] leading-none font-extrabold tracking-[-0.03em] text-ink">
              {formatNumber(totals[key])}
            </p>
          </li>
        ))}
      </ul>

      <section aria-labelledby="par-collaborateur" className="flex flex-col gap-3">
        <h2 id="par-collaborateur" className="text-title-sm text-ink">
          Par collaborateur
        </h2>
        {collaborators.length === 0 ? (
          <p className="text-sm text-steel-600">
            Aucune carte attribuée à un collaborateur pour le moment.
          </p>
        ) : (
          <Table
            caption="Activité par collaborateur"
            headers={['Collaborateur', 'Cartes', 'Visites', 'Scans', 'Clics', 'Fiches']}
            rows={collaborators.map((person) => ({
              key: person.userId,
              cells: [
                `${person.firstName} ${person.lastName}`.trim(),
                person.cards,
                person.totals.views,
                person.totals.scans,
                person.totals.clicks,
                person.totals.vcardDownloads,
              ],
            }))}
          />
        )}
      </section>

      <section aria-labelledby="par-carte" className="flex flex-col gap-3">
        <h2 id="par-carte" className="text-title-sm text-ink">
          Par carte
        </h2>
        {cards.length === 0 ? (
          <p className="text-sm text-steel-600">Aucune carte d’entreprise pour le moment.</p>
        ) : (
          <Table
            caption="Activité par carte"
            headers={['Carte', 'Visites', 'Scans', 'Clics', 'Fiches']}
            rows={cards.map((card) => ({
              key: card.cardId,
              cells: [
                card.label,
                card.totals.views,
                card.totals.scans,
                card.totals.clicks,
                card.totals.vcardDownloads,
              ],
            }))}
          />
        )}
      </section>
    </div>
  );
}
