import type { ReactNode } from 'react';
import { formatNumber, formatPercent } from '@/lib/format';

export type MeterItem = { label: string; value: number; icon?: ReactNode };

/** Répartition en barres horizontales d'une seule teinte : l'identité est portée par le libellé. */
export function MeterList({ items, unit }: { items: MeterItem[]; unit: string }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  return (
    <ul className="flex flex-col gap-4">
      {items.map(({ label, value, icon }) => {
        const share = total > 0 ? value / total : 0;
        return (
          <li key={label}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="flex items-center gap-2 font-semibold text-ink [&_svg]:size-4 [&_svg]:text-steel-600">
                {icon}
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
              aria-label={`${label} : ${formatNumber(value)} ${unit} (${formatPercent(share)})`}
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
  );
}
