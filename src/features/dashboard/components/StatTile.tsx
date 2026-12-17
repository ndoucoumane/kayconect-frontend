import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { Sparkline } from '@/components/ui/Sparkline';
import { cn } from '@/lib/cn';
import { formatCompact, formatNumber, formatShortDay, formatSignedPercent } from '@/lib/format';

type StatTileProps = {
  label: string;
  value: number;
  /** Évolution relative vs la période précédente ; null si non calculable. */
  change: number | null;
  series: { period: string; value: number }[];
  periodLabel: string;
};

/** Tuile d'indicateur : libellé, valeur, évolution signée (icône + texte), courbe sur la période. */
export function StatTile({ label, value, change, series, periodLabel }: StatTileProps) {
  // Une variation qui s'arrondit à 0 % est une stabilité, pas une hausse ni une baisse.
  const direction =
    change === null || Math.abs(change) < 0.005 ? 'flat' : change > 0 ? 'up' : 'down';
  const Icon = direction === 'up' ? TrendingUp : direction === 'down' ? TrendingDown : Minus;
  const first = series[0];
  const lastPoint = series.at(-1);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5">
      <p className="text-sm font-semibold text-steel-600">{label}</p>
      <p className="text-[2rem] leading-none font-extrabold tracking-[-0.035em] text-ink">
        {formatCompact(value)}
      </p>
      <p
        className={cn(
          'flex items-center gap-1.5 text-sm font-semibold',
          direction === 'up' && 'text-success-700',
          direction === 'down' && 'text-danger-700',
          direction === 'flat' && 'text-steel-600',
        )}
      >
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {change === null ? (
          <span className="font-medium">Pas de période de comparaison</span>
        ) : (
          <span>
            {formatSignedPercent(change)}
            <span className="font-medium text-steel-600"> vs {periodLabel}</span>
          </span>
        )}
      </p>
      {first && lastPoint && (
        <Sparkline
          className="mt-1"
          values={series.map((point) => point.value)}
          labels={series.map((point) => formatShortDay(point.period))}
          formatValue={formatNumber}
          summary={`${label} par jour, du ${formatShortDay(first.period)} (${formatNumber(first.value)}) au ${formatShortDay(lastPoint.period)} (${formatNumber(lastPoint.value)}).`}
        />
      )}
    </div>
  );
}
