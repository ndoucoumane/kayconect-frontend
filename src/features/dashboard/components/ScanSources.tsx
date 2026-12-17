import { Link2, Nfc, QrCode } from 'lucide-react';
import { formatNumber, formatPercent } from '@/lib/format';
import type { AnalyticsTotals } from '@/types/analytics';

/** Répartition des scans par source. Une seule teinte : l'identité est portée par le libellé. */
export function ScanSources({ totals }: { totals: AnalyticsTotals }) {
  const rows = [
    { label: 'QR Code', icon: QrCode, value: totals.qrScans },
    { label: 'Carte NFC', icon: Nfc, value: totals.nfcScans },
    { label: 'Lien partagé', icon: Link2, value: totals.linkVisits },
  ];
  const total = rows.reduce((sum, row) => sum + row.value, 0);

  return (
    <section
      aria-labelledby="sources-titre"
      className="rounded-2xl border border-line bg-white p-5 sm:p-6"
    >
      <h2 id="sources-titre" className="text-title-sm text-ink">
        D’où viennent vos visiteurs
      </h2>
      <p className="mt-1 text-sm text-steel-600">Accès à vos cartes par source, robots exclus.</p>
      <ul className="mt-6 flex flex-col gap-5">
        {rows.map(({ label, icon: Icon, value }) => {
          const share = total > 0 ? value / total : 0;
          return (
            <li key={label}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 font-semibold text-ink">
                  <Icon aria-hidden="true" className="size-4 text-steel-600" />
                  {label}
                </span>
                <span className="font-bold text-ink">
                  {formatNumber(value)}
                  <span className="ml-1.5 font-medium text-steel-600">{formatPercent(share)}</span>
                </span>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-brand-50"
                role="meter"
                aria-label={`${label} : ${formatPercent(share)} des accès`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(share * 100)}
              >
                <div
                  className="h-full rounded-full bg-brand-600"
                  style={{ width: `${share * 100}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
