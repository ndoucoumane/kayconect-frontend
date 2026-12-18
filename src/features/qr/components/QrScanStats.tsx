import { useQuery } from '@tanstack/react-query';
import { Link2, Nfc, QrCode } from 'lucide-react';
import { useMemo } from 'react';
import { Skeleton } from '@/components/ui/Spinner';
import { scanStatisticsQuery } from '@/features/analytics/queries';
import { useHistoryLimit } from '@/features/subscription/queries';
import { lastDays } from '@/lib/dates';
import { formatDateTime, formatNumber } from '@/lib/format';

const PERIOD_DAYS = 30;

/** Scans de la carte par source sur les 30 derniers jours (ou l'historique permis par l'offre). */
export function QrScanStats({ cardId }: { cardId: string }) {
  const limit = useHistoryLimit();
  const days = Math.min(PERIOD_DAYS, limit.historyDays ?? PERIOD_DAYS);
  const range = useMemo(() => lastDays(days), [days]);
  const stats = useQuery({ ...scanStatisticsQuery(cardId, range), enabled: limit.ready });

  // Indicateur secondaire : en cas d'erreur, la page reste utilisable sans lui.
  if (stats.isError) return null;

  const rows = stats.data
    ? [
        { label: 'QR Code', icon: QrCode, value: stats.data.qrScans },
        { label: 'Carte NFC', icon: Nfc, value: stats.data.nfcScans },
        { label: 'Lien', icon: Link2, value: stats.data.linkVisits },
      ]
    : [];

  return (
    <section
      aria-labelledby="scans-titre"
      className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5"
    >
      <div>
        <h2 id="scans-titre" className="text-title-sm text-ink">
          Scans des {days} derniers jours
        </h2>
        <p className="mt-1 text-sm text-steel-600">Par source, robots et doublons exclus.</p>
      </div>
      {!stats.data ? (
        <Skeleton className="h-24 rounded-xl" />
      ) : (
        <>
          <dl className="grid grid-cols-3 gap-2">
            {rows.map(({ label, icon: Icon, value }) => (
              <div key={label} className="flex flex-col gap-1 rounded-xl bg-mist p-3">
                <dt className="flex items-center gap-1.5 text-xs font-semibold text-steel-600">
                  <Icon aria-hidden="true" className="size-3.5" />
                  {label}
                </dt>
                <dd className="text-lg font-bold text-ink">{formatNumber(value)}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm text-steel-600">
            {stats.data.lastScanAt
              ? `Dernier scan : ${formatDateTime(stats.data.lastScanAt)}.`
              : 'Aucun scan sur la période.'}
            {stats.data.excludedBots + stats.data.excludedDuplicates > 0 &&
              ` ${formatNumber(stats.data.excludedBots + stats.data.excludedDuplicates)} accès de robots ou répétés écartés.`}
          </p>
        </>
      )}
    </section>
  );
}
